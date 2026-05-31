import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "../config/env";
import * as schema from "./schema";

type Database = ReturnType<typeof drizzle<typeof schema>>;

let dbInstance: Database | null = null;
let poolInstance: mysql.Pool | null = null;

export function getDb(): Database | null {
  if (!env.DATABASE_URL) {
    return null;
  }

  if (!poolInstance) {
    poolInstance = mysql.createPool({
      uri: env.DATABASE_URL,
      ssl: { rejectUnauthorized: true },
    });
  }

  if (!dbInstance) {
    dbInstance = drizzle(poolInstance, {
      schema,
      mode: "default",
    }) as unknown as Database;
  }

  return dbInstance;
}

export function getDbPool(): mysql.Pool | null {
  getDb();
  return poolInstance;
}
