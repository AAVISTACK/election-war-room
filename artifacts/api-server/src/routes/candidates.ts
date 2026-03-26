import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { candidatesTable, constituenciesTable } from "@workspace/db/schema";
import { eq, ilike, and, sql, count, asc, desc } from "drizzle-orm";

const router: IRouter = Router();

// Deterministic win probability based on vote share + incumbent status
function calcWinProbability(voteShare: number | null, isWinner: boolean | null): number {
  const base = (voteShare ?? 0) * 1.8;
  const incumbentBonus = isWinner ? 18 : 0;
  // Deterministic jitter based on vote share
  const jitter = ((voteShare ?? 10) % 11) - 5;
  return Math.min(96, Math.max(3, base + incumbentBonus + jitter));
}

router.get("/", async (req, res) => {
  try {
    const { constituencyId, party, year, search, page = "1", limit = "50" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (constituencyId) conditions.push(eq(candidatesTable.constituencyId, parseInt(constituencyId)));
    if (party) conditions.push(ilike(candidatesTable.party, `%${party}%`));
    if (year) conditions.push(eq(candidatesTable.year, parseInt(year)));
    if (search) conditions.push(ilike(candidatesTable.name, `%${search}%`));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rawData, totalResult] = await Promise.all([
      db.select({
        id: candidatesTable.id,
        name: candidatesTable.name,
        party: candidatesTable.party,
        constituencyId: candidatesTable.constituencyId,
        constituencyName: constituenciesTable.name,
        state: constituenciesTable.state,
        votesReceived: candidatesTable.votesReceived,
        voteSharePercent: candidatesTable.voteSharePercent,
        isWinner: candidatesTable.isWinner,
        year: candidatesTable.year,
        gender: candidatesTable.gender,
        age: candidatesTable.age,
      })
        .from(candidatesTable)
        .leftJoin(constituenciesTable, eq(candidatesTable.constituencyId, constituenciesTable.id))
        .where(where)
        .limit(limitNum)
        .offset(offset)
        .orderBy(desc(candidatesTable.votesReceived)),
      db.select({ count: count() }).from(candidatesTable).where(where),
    ]);

    const data = rawData.map(c => ({
      ...c,
      winProbability: calcWinProbability(c.voteSharePercent, c.isWinner),
    }));

    res.json({
      data,
      total: Number(totalResult[0]?.count ?? 0),
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get candidates");
    res.status(500).json({ error: "internal_error", message: "Failed to fetch candidates" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "bad_request", message: "Invalid ID" });
    }

    const [row] = await db.select({
      id: candidatesTable.id,
      name: candidatesTable.name,
      party: candidatesTable.party,
      constituencyId: candidatesTable.constituencyId,
      constituencyName: constituenciesTable.name,
      state: constituenciesTable.state,
      votesReceived: candidatesTable.votesReceived,
      voteSharePercent: candidatesTable.voteSharePercent,
      isWinner: candidatesTable.isWinner,
      year: candidatesTable.year,
      gender: candidatesTable.gender,
      age: candidatesTable.age,
    })
      .from(candidatesTable)
      .leftJoin(constituenciesTable, eq(candidatesTable.constituencyId, constituenciesTable.id))
      .where(eq(candidatesTable.id, id));

    if (!row) {
      return res.status(404).json({ error: "not_found", message: "Candidate not found" });
    }

    // Get historical performance for same candidate name in same constituency
    const history = await db.select({
      year: candidatesTable.year,
      votes: candidatesTable.votesReceived,
      voteShare: candidatesTable.voteSharePercent,
      isWinner: candidatesTable.isWinner,
    })
      .from(candidatesTable)
      .where(and(
        ilike(candidatesTable.name, row.name),
        eq(candidatesTable.constituencyId, row.constituencyId)
      ))
      .orderBy(asc(candidatesTable.year));

    res.json({
      ...row,
      winProbability: calcWinProbability(row.voteSharePercent, row.isWinner),
      historicalPerformance: history.map(h => ({
        year: h.year,
        votes: h.votes,
        voteShare: h.voteShare,
        isWinner: h.isWinner,
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get candidate");
    res.status(500).json({ error: "internal_error", message: "Failed to fetch candidate" });
  }
});

export default router;
