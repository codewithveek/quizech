import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const sessionQuestions = mysqlTable(
  "session_questions",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    sessionId: varchar("session_id", { length: 36 }).notNull(),
    questionNumber: int("question_number").notNull(),
    questionText: text("question_text").notNull(),
    correctAnswer: varchar("correct_answer", { length: 500 }).notNull(),
    playerAnswer: varchar("player_answer", { length: 500 }),
    isCorrect: boolean("is_correct").notNull().default(false),
    timeTakenMs: int("time_taken_ms"),
    pointsEarned: int("points_earned").notNull().default(0),
    lifelineUsed: boolean("lifeline_used").notNull().default(false),
    category: varchar("category", { length: 100 }),
    difficulty: mysqlEnum("difficulty", ["easy", "medium", "hard"]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("session_questions_session_idx").on(table.sessionId),
    index("session_questions_correct_idx").on(table.sessionId, table.isCorrect),
  ]
);

export type SessionQuestion = typeof sessionQuestions.$inferSelect;
export type NewSessionQuestion = typeof sessionQuestions.$inferInsert;
