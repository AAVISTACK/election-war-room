import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sentimentLogTable, constituenciesTable } from "@workspace/db/schema";
import { eq, sql, desc, and, gte } from "drizzle-orm";

const router: IRouter = Router();

// Simple keyword-based sentiment scorer
function analyzeSentiment(text: string): { sentiment: "positive" | "negative" | "neutral"; score: number } {
  const positiveWords = ["win", "victory", "strong", "great", "support", "lead", "popular", "ahead", "trust", "confident", "good", "excellent", "promising"];
  const negativeWords = ["lose", "weak", "corrupt", "scandal", "failing", "behind", "problem", "issue", "protest", "anger", "bad", "poor", "oppose"];

  const lower = text.toLowerCase();
  const posCount = positiveWords.filter(w => lower.includes(w)).length;
  const negCount = negativeWords.filter(w => lower.includes(w)).length;

  if (posCount > negCount) return { sentiment: "positive", score: 0.5 + (posCount - negCount) * 0.1 };
  if (negCount > posCount) return { sentiment: "negative", score: -(0.5 + (negCount - posCount) * 0.1) };
  return { sentiment: "neutral", score: 0 };
}

router.get("/", async (req, res) => {
  try {
    const { constituencyId, days = "30" } = req.query as Record<string, string>;
    const daysNum = Math.min(90, parseInt(days));
    const since = new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000);

    const conditions = [gte(sentimentLogTable.createdAt, since)];
    if (constituencyId) conditions.push(eq(sentimentLogTable.constituencyId, parseInt(constituencyId)));

    // Get daily aggregated sentiment
    const dailyData = await db.select({
      date: sql<string>`date_trunc('day', ${sentimentLogTable.createdAt})::date::text`,
      positive: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'positive')`,
      negative: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'negative')`,
      neutral: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'neutral')`,
      constituencyId: sentimentLogTable.constituencyId,
    })
      .from(sentimentLogTable)
      .where(and(...conditions))
      .groupBy(sql`date_trunc('day', ${sentimentLogTable.createdAt})::date::text`, sentimentLogTable.constituencyId)
      .orderBy(sql`date_trunc('day', ${sentimentLogTable.createdAt})::date::text`);

    // Overall totals
    const overall = await db.select({
      positive: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'positive')`,
      negative: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'negative')`,
      neutral: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'neutral')`,
    })
      .from(sentimentLogTable)
      .where(and(...conditions));

    const tot = overall[0] ?? { positive: 0, negative: 0, neutral: 0 };
    const total = Number(tot.positive) + Number(tot.negative) + Number(tot.neutral) || 1;

    // Top positive and negative constituencies
    const constituencyAgg = await db.select({
      constituencyId: sentimentLogTable.constituencyId,
      constituencyName: constituenciesTable.name,
      positive: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'positive')`,
      negative: sql<number>`count(*) filter (where ${sentimentLogTable.sentiment} = 'negative')`,
      total: sql<number>`count(*)`,
    })
      .from(sentimentLogTable)
      .leftJoin(constituenciesTable, eq(sentimentLogTable.constituencyId, constituenciesTable.id))
      .where(sql`${sentimentLogTable.constituencyId} is not null`)
      .groupBy(sentimentLogTable.constituencyId, constituenciesTable.name)
      .orderBy(desc(sql`count(*)`))
      .limit(10);

    const topPositive = constituencyAgg
      .map(c => ({
        name: c.constituencyName ?? `Constituency ${c.constituencyId}`,
        score: Number(c.total) > 0 ? (Number(c.positive) / Number(c.total)) * 100 : 0,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const topNegative = constituencyAgg
      .map(c => ({
        name: c.constituencyName ?? `Constituency ${c.constituencyId}`,
        score: Number(c.total) > 0 ? (Number(c.negative) / Number(c.total)) * 100 : 0,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    res.json({
      data: dailyData.map(d => ({
        date: d.date,
        positive: Number(d.positive),
        negative: Number(d.negative),
        neutral: Number(d.neutral),
        constituencyId: d.constituencyId,
        constituencyName: null,
      })),
      overallSentiment: {
        positive: Math.round((Number(tot.positive) / total) * 100),
        negative: Math.round((Number(tot.negative) / total) * 100),
        neutral: Math.round((Number(tot.neutral) / total) * 100),
      },
      topPositiveConstituencies: topPositive,
      topNegativeConstituencies: topNegative,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get sentiment");
    res.status(500).json({ error: "internal_error", message: "Failed to fetch sentiment" });
  }
});

router.post("/log", async (req, res) => {
  try {
    const { text, constituencyId, source = "manual" } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "bad_request", message: "text is required" });
    }

    const { sentiment, score } = analyzeSentiment(text);
    const [inserted] = await db.insert(sentimentLogTable).values({
      text,
      constituencyId: constituencyId ?? null,
      source,
      sentiment,
      score: Math.abs(score),
    }).returning();

    res.json({ id: inserted.id, sentiment, score: Math.abs(score) });
  } catch (err) {
    req.log.error({ err }, "Failed to log sentiment");
    res.status(500).json({ error: "internal_error", message: "Failed to log sentiment" });
  }
});

export default router;
