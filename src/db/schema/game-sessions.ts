import { boolean, index, int, mysqlEnum, mysqlTable, timestamp, varchar } from "drizzle-orm/mysql-core";

export const gameSessions = mysqlTable(
  "game_sessions",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 }),
    mode: mysqlEnum("mode", ["category", "alphabet", "speed", "random"]).notNull(),
    category: varchar("category", { length: 100 }),
    alphabetLetter: varchar("alphabet_letter", { length: 1 }),
    score: int("score").notNull().default(0),
    questionsAnswered: int("questions_answered").notNull().default(0),
    lifelineUsed: boolean("lifeline_used").notNull().default(false),
    completed: boolean("completed").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
  },
  (table) => ([
     index("game_sessions_user_idx").on(table.userId),
     index("game_sessions_created_idx").on(table.createdAt),
  ])
);

export type GameSession = typeof gameSessions.$inferSelect;
export type NewGameSession = typeof gameSessions.$inferInsert;