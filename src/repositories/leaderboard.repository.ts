import { desc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "../db/db";
import { leaderboard, users } from "../db/schema";
import { ServiceUnavailableError } from "../lib/errors";
import type { NewLeaderboardRow } from "../db/schema/leaderboard";

function requireDb() {
  const db = getDb();
  if (!db) throw new ServiceUnavailableError("Database is not configured.");
  return db;
}

export class LeaderboardRepository {
  static async create(data: NewLeaderboardRow): Promise<void> {
    const db = requireDb();
    await db.insert(leaderboard).values(data);
  }

  static async getAllTime(limit = 20) {
    const db = requireDb();
    return db
      .select({
        userId: users.id,
        name: users.name,
        avatarUrl: users.avatarUrl,
        score: leaderboard.score,
        mode: leaderboard.mode,
        createdAt: leaderboard.createdAt,
      })
      .from(leaderboard)
      .innerJoin(users, eq(users.id, leaderboard.userId))
      .orderBy(desc(leaderboard.score), desc(leaderboard.createdAt))
      .limit(limit);
  }

  static async getDaily(limit = 20) {
    const db = requireDb();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    return db
      .select({
        userId: users.id,
        name: users.name,
        avatarUrl: users.avatarUrl,
        score: leaderboard.score,
        mode: leaderboard.mode,
        createdAt: leaderboard.createdAt,
      })
      .from(leaderboard)
      .innerJoin(users, eq(users.id, leaderboard.userId))
      .where(gte(leaderboard.createdAt, startOfDay))
      .orderBy(desc(leaderboard.score), desc(leaderboard.createdAt))
      .limit(limit);
  }

  static async getRank(score: number): Promise<number | null> {
    const db = requireDb();
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(leaderboard)
      .where(sql`${leaderboard.score} > ${score}`);

    return Number(result?.count ?? 0) + 1;
  }
}