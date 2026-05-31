import { getDb } from "../db/db";
import { sessionQuestions } from "../db/schema";
import type { NewSessionQuestion } from "../db/schema/session-questions";

export class SessionQuestionRepository {
  static async create(data: NewSessionQuestion): Promise<void> {
    const db = getDb();
    if (!db) {
      return;
    }

    await db.insert(sessionQuestions).values(data);
  }
}
