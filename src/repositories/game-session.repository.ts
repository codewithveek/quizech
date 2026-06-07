import { eq } from "drizzle-orm";
import { getDb } from "../db/db";
import { gameSessions } from "../db/schema";
import { ServiceUnavailableError } from "../lib/errors";
import type { NewGameSession } from "../db/schema/game-sessions";

function requireDb() {
  const db = getDb();
  if (!db) throw new ServiceUnavailableError("Database is not configured.");
  return db;
}

export class GameSessionRepository {
  static async create(data: NewGameSession): Promise<void> {
    const db = requireDb();
    await db.insert(gameSessions).values(data);
  }

  static async complete(
    sessionId: string,
    payload: Pick<
      NewGameSession,
      | "userId"
      | "score"
      | "questionsAnswered"
      | "lifelineUsed"
      | "completed"
      | "completedAt"
    >
  ): Promise<void> {
    const db = requireDb();
    await db
      .update(gameSessions)
      .set(payload)
      .where(eq(gameSessions.id, sessionId));
  }
}