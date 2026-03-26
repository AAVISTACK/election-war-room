import { Router, type IRouter } from "express";
import multer from "multer";
import { parse } from "csv-parse/sync";
import { db } from "@workspace/db";
import {
  uploadStagingTable,
  constituenciesTable,
  candidatesTable,
  boothDataTable,
} from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Suggested column mappings per data type
const SUGGESTED_MAPPINGS: Record<string, Record<string, string[]>> = {
  constituencies: {
    name: ["constituency", "constituency_name", "ac_name", "segment", "area_name", "name"],
    state: ["state", "state_name", "province"],
    district: ["district", "district_name", "zone"],
    totalVoters: ["total_voters", "voters", "registered_voters", "electorate"],
    totalVotesCast: ["total_votes", "votes_cast", "valid_votes", "total_votes_polled"],
    turnoutPercent: ["turnout", "turnout_percent", "voter_turnout", "poll_percentage"],
    winningParty: ["winning_party", "winner_party", "party_won", "elected_party"],
    winningCandidate: ["winning_candidate", "winner", "elected_candidate"],
    winningVotes: ["winning_votes", "winner_votes", "votes_won"],
    margin: ["margin", "victory_margin", "winning_margin"],
    year: ["year", "election_year", "poll_year"],
  },
  candidates: {
    name: ["candidate_name", "candidate", "name", "contestant"],
    party: ["party", "party_name", "political_party"],
    constituencyId: ["constituency_id", "segment_id", "ac_no"],
    votesReceived: ["votes", "votes_received", "total_votes", "vote_count"],
    voteSharePercent: ["vote_share", "vote_percent", "percentage", "vote_share_percent"],
    isWinner: ["winner", "is_winner", "elected", "won"],
    year: ["year", "election_year"],
    gender: ["gender", "sex"],
    age: ["age"],
  },
  booth_data: {
    boothNumber: ["booth", "booth_no", "booth_number", "polling_station"],
    constituencyId: ["constituency_id", "segment_id", "ac_no"],
    totalVoters: ["total_voters", "registered_voters"],
    totalVotesCast: ["votes_cast", "total_votes"],
    turnoutPercent: ["turnout", "turnout_percent"],
    year: ["year", "election_year"],
  },
};

function suggestMappings(columns: string[], dataType: string): Record<string, string> {
  const suggestions: Record<string, string> = {};
  const mappings = SUGGESTED_MAPPINGS[dataType] ?? {};
  const lowerCols = columns.map(c => c.toLowerCase().trim());

  for (const [field, aliases] of Object.entries(mappings)) {
    for (const alias of aliases) {
      const idx = lowerCols.indexOf(alias.toLowerCase());
      if (idx !== -1) {
        suggestions[field] = columns[idx];
        break;
      }
    }
  }
  return suggestions;
}

// POST /upload/csv - Accept file and return columns + sample rows
router.post("/csv", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "bad_request", message: "No file uploaded" });
    }

    const dataType = req.body.dataType as string;
    if (!["constituencies", "candidates", "booth_data"].includes(dataType)) {
      return res.status(400).json({ error: "bad_request", message: "Invalid dataType. Use constituencies, candidates, or booth_data" });
    }

    const csvText = req.file.buffer.toString("utf-8");
    let records: Record<string, string>[] = [];
    try {
      records = parse(csvText, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      }) as Record<string, string>[];
    } catch (parseErr) {
      return res.status(400).json({ error: "parse_error", message: "Failed to parse CSV. Ensure file is valid CSV format." });
    }

    if (records.length === 0) {
      return res.status(400).json({ error: "empty_file", message: "CSV file contains no data rows" });
    }

    const columns = Object.keys(records[0]);
    const uploadId = randomUUID();
    const sampleRows = records.slice(0, 5);

    // Store in staging table
    await db.insert(uploadStagingTable).values({
      uploadId,
      filename: req.file.originalname,
      dataType,
      columns: columns,
      rowCount: records.length,
      rawData: records,
      status: "pending",
    });

    res.json({
      uploadId,
      filename: req.file.originalname,
      rowCount: records.length,
      columns,
      sampleRows,
      suggestedMappings: suggestMappings(columns, dataType),
      dataType,
    });
  } catch (err) {
    req.log.error({ err }, "Upload CSV failed");
    res.status(500).json({ error: "internal_error", message: "Failed to process upload" });
  }
});

// POST /upload/map-and-import - Map columns and import into DB
router.post("/map-and-import", async (req, res) => {
  try {
    const { uploadId, dataType, columnMappings, year } = req.body;

    if (!uploadId || !dataType || !columnMappings) {
      return res.status(400).json({ error: "bad_request", message: "uploadId, dataType, and columnMappings are required" });
    }

    const [staging] = await db.select().from(uploadStagingTable).where(eq(uploadStagingTable.uploadId, uploadId));
    if (!staging) {
      return res.status(404).json({ error: "not_found", message: "Upload session not found or expired" });
    }

    const rawData = staging.rawData as Record<string, string>[];
    let importedRows = 0;
    let skippedRows = 0;
    const errors: string[] = [];

    const BATCH = 200;

    if (dataType === "constituencies") {
      const rows = [];
      for (const [i, row] of rawData.entries()) {
        try {
          const name = row[columnMappings.name]?.trim();
          const state = row[columnMappings.state]?.trim();
          if (!name || !state) { skippedRows++; continue; }

          const turnout = parseFloat(row[columnMappings.turnoutPercent]) || null;
          const margin = parseInt(row[columnMappings.margin]) || null;
          const totalVotes = parseInt(row[columnMappings.totalVotesCast]) || null;

          // Calculate strength score
          let strength = 50;
          if (turnout !== null) strength += (turnout - 60) * 0.5;
          if (margin !== null && totalVotes && totalVotes > 0) {
            strength += ((margin / totalVotes) * 100) * 0.8;
          }
          const strengthScore = Math.min(100, Math.max(0, strength));

          rows.push({
            name,
            state,
            district: row[columnMappings.district]?.trim() || null,
            totalVoters: parseInt(row[columnMappings.totalVoters]) || null,
            totalVotesCast: totalVotes,
            turnoutPercent: turnout,
            winningParty: row[columnMappings.winningParty]?.trim() || null,
            winningCandidate: row[columnMappings.winningCandidate]?.trim() || null,
            winningVotes: parseInt(row[columnMappings.winningVotes]) || null,
            margin,
            year: parseInt(row[columnMappings.year]) || year || null,
            strengthScore,
          });
          importedRows++;
        } catch (rowErr) {
          skippedRows++;
          if (errors.length < 5) errors.push(`Row ${i + 1}: ${rowErr}`);
        }
      }

      for (let i = 0; i < rows.length; i += BATCH) {
        await db.insert(constituenciesTable).values(rows.slice(i, i + BATCH));
      }

    } else if (dataType === "candidates") {
      const rows = [];
      for (const [i, row] of rawData.entries()) {
        try {
          const name = row[columnMappings.name]?.trim();
          const party = row[columnMappings.party]?.trim();
          const constituencyId = parseInt(row[columnMappings.constituencyId]);
          if (!name || !party || !constituencyId || isNaN(constituencyId)) { skippedRows++; continue; }

          const winnerVal = row[columnMappings.isWinner]?.toLowerCase().trim();
          const isWinner = ["1", "yes", "true", "winner", "won"].includes(winnerVal ?? "");

          rows.push({
            name,
            party,
            constituencyId,
            votesReceived: parseInt(row[columnMappings.votesReceived]) || null,
            voteSharePercent: parseFloat(row[columnMappings.voteSharePercent]) || null,
            isWinner,
            year: parseInt(row[columnMappings.year]) || year || null,
            gender: row[columnMappings.gender]?.trim() || null,
            age: parseInt(row[columnMappings.age]) || null,
          });
          importedRows++;
        } catch (rowErr) {
          skippedRows++;
          if (errors.length < 5) errors.push(`Row ${i + 1}: ${rowErr}`);
        }
      }

      for (let i = 0; i < rows.length; i += BATCH) {
        await db.insert(candidatesTable).values(rows.slice(i, i + BATCH));
      }

    } else if (dataType === "booth_data") {
      const rows = [];
      for (const [i, row] of rawData.entries()) {
        try {
          const constituencyId = parseInt(row[columnMappings.constituencyId]);
          if (!constituencyId || isNaN(constituencyId)) { skippedRows++; continue; }

          rows.push({
            boothNumber: row[columnMappings.boothNumber]?.trim() || null,
            constituencyId,
            totalVoters: parseInt(row[columnMappings.totalVoters]) || null,
            totalVotesCast: parseInt(row[columnMappings.totalVotesCast]) || null,
            turnoutPercent: parseFloat(row[columnMappings.turnoutPercent]) || null,
            year: parseInt(row[columnMappings.year]) || year || null,
          });
          importedRows++;
        } catch (rowErr) {
          skippedRows++;
          if (errors.length < 5) errors.push(`Row ${i + 1}: ${rowErr}`);
        }
      }

      for (let i = 0; i < rows.length; i += BATCH) {
        await db.insert(boothDataTable).values(rows.slice(i, i + BATCH));
      }
    }

    // Mark staging as imported
    await db.update(uploadStagingTable)
      .set({ status: "imported" })
      .where(eq(uploadStagingTable.uploadId, uploadId));

    res.json({ success: true, importedRows, skippedRows, errors });
  } catch (err) {
    req.log.error({ err }, "Map-and-import failed");
    res.status(500).json({ error: "internal_error", message: "Failed to import data" });
  }
});

export default router;
