import { getDb } from "../db/db";
import { sessionQuestions } from "../db/schema";
import { ServiceUnavailableError } from "../lib/errors";
import type { NewSessionQuestion } from "../db/schema/session-questions";

function requireDb() {
  const db = getDb();
  if (!db) throw new ServiceUnavailableError("Database is not configured.");
  return db;
}

export class SessionQuestionRepository {
  static async create(data: NewSessionQuestion): Promise<void> {
    const db = requireDb();
    await db.insert(sessionQuestions).values(data);
  }
}