import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { candidatesTable, constituenciesTable, sentimentLogTable, uploadStagingTable } from "@workspace/db/schema";
import { sql, count, avg } from "drizzle-orm";

const router: IRouter = Router();

router.get("/summary", async (req, res) => {
  try {
    // Parallel queries for speed
    const [
      constituencyCount,
      candidateCount,
      stateCount,
      avgTurnout,
      strengthData,
      partyData,
      recentUpload,
    ] = await Promise.all([
      db.select({ count: count() }).from(constituenciesTable),
      db.select({ count: count() }).from(candidatesTable),
      db.selectDistinct({ state: constituenciesTable.state }).from(constituenciesTable),
      db.select({ avg: avg(constituenciesTable.turnoutPercent) }).from(constituenciesTable),
      db.select({
        strengthScore: constituenciesTable.strengthScore,
      }).from(constituenciesTable),
      db.select({
        party: candidatesTable.party,
        count: count(),
        wins: sql<number>`count(*) filter (where ${candidatesTable.isWinner} = true)`,
      })
        .from(candidatesTable)
        .groupBy(candidatesTable.party)
        .orderBy(sql`count(*) desc`)
        .limit(5),
      db.select({ count: count() })
        .from(uploadStagingTable)
        .where(sql`${uploadStagingTable.createdAt} > now() - interval '7 days'`),
    ]);

    const strongCount = strengthData.filter(c => (c.strengthScore ?? 0) >= 70).length;
    const weakCount = strengthData.filter(c => (c.strengthScore ?? 50) < 40).length;

    const topParties = partyData.map(p => ({
      party: p.party,
      count: Number(p.count),
      winCount: Number(p.wins),
    }));

    res.json({
      totalConstituencies: Number(constituencyCount[0]?.count ?? 0),
      totalCandidates: Number(candidateCount[0]?.count ?? 0),
      totalStates: stateCount.length,
      avgTurnout: Number(avgTurnout[0]?.avg ?? 0),
      strongConstituencies: strongCount,
      weakConstituencies: weakCount,
      topParties,
      recentUploads: Number(recentUpload[0]?.count ?? 0),
      aiInsightCount: 8,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    res.status(500).json({ error: "internal_error", message: "Failed to fetch summary" });
  }
});

export default router;
