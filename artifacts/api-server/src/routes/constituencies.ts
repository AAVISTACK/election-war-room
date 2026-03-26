import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { constituenciesTable, candidatesTable } from "@workspace/db/schema";
import { eq, ilike, and, sql, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { state, year, search, page = "1", limit = "50" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (state) conditions.push(eq(constituenciesTable.state, state));
    if (year) conditions.push(eq(constituenciesTable.year, parseInt(year)));
    if (search) conditions.push(ilike(constituenciesTable.name, `%${search}%`));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [data, totalResult] = await Promise.all([
      db.select().from(constituenciesTable)
        .where(where)
        .limit(limitNum)
        .offset(offset)
        .orderBy(constituenciesTable.name),
      db.select({ count: count() }).from(constituenciesTable).where(where),
    ]);

    res.json({
      data,
      total: Number(totalResult[0]?.count ?? 0),
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get constituencies");
    res.status(500).json({ error: "internal_error", message: "Failed to fetch constituencies" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "bad_request", message: "Invalid ID" });
    }

    const [constituency] = await db.select().from(constituenciesTable).where(eq(constituenciesTable.id, id));
    if (!constituency) {
      return res.status(404).json({ error: "not_found", message: "Constituency not found" });
    }

    const candidates = await db.select().from(candidatesTable)
      .where(and(
        eq(candidatesTable.constituencyId, id),
        constituency.year ? eq(candidatesTable.year, constituency.year) : sql`1=1`
      ))
      .orderBy(sql`${candidatesTable.votesReceived} desc nulls last`);

    res.json({
      ...constituency,
      candidates,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get constituency");
    res.status(500).json({ error: "internal_error", message: "Failed to fetch constituency" });
  }
});

export default router;
