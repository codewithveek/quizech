import type { Config } from "drizzle-kit";
import { env } from "@/config/env";

export default {
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "mysql",
  verbose: true,
  dbCredentials: {
    url: env.DATABASE_URL + '?ssl={"rejectUnauthorized":true}' || "",
  },
} satisfies Config;
