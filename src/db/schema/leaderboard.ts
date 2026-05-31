import { index, int, mysqlTable, timestamp, varchar } from "drizzle-orm/mysql-core";

export const leaderboard = mysqlTable(
  "leaderboard",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 }).notNull(),
    sessionId: varchar("session_id", { length: 36 }).notNull(),
    score: int("score").notNull(),
    mode: varchar("mode", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("leaderboard_score_idx").on(table.score),
    index("leaderboard_daily_idx").on(table.createdAt, table.score),
  ]
);

export type LeaderboardRow = typeof leaderboard.$inferSelect;
export type NewLeaderboardRow = typeof leaderboard.$inferInsert;