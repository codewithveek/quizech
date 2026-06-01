import { existsSync } from "node:fs";
import { basename, relative, resolve } from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

const envFileCandidates = [
  resolve(process.cwd(), ".env"),
  resolve(process.cwd(), "src/.env"),
];
const loadedEnvFiles = envFileCandidates.flatMap((envFilePath) => {
  if (!existsSync(envFilePath)) {
    return [];
  }

  dotenv.config({ path: envFilePath, override: true });

  const relativePath = relative(process.cwd(), envFilePath);
  return [relativePath.length > 0 ? relativePath : basename(envFilePath)];
});

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3800),
  APP_URL: z.url().default("http://localhost:3800"),
  BETTER_AUTH_URL: z.url().optional(),
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  AI_PROVIDER: z.enum(["openrouter", "claude", "openai"]).default("openrouter"),
  OPENROUTER_API_KEY: z.string().min(1).optional(),
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  UPSTASH_REDIS_REST_URL: z.url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  SESSION_TTL_MINUTES: z.coerce.number().int().positive().default(30),
  SESSION_START_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
  SESSION_START_RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(60 * 60 * 1000),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues
    .map((issue) => issue.message)
    .join(", ");
  throw new Error(`Invalid environment configuration: ${issues}`);
}

export const env = {
  ...parsedEnv.data,
  loadedEnvFiles,
  BETTER_AUTH_URL: parsedEnv.data.BETTER_AUTH_URL ?? parsedEnv.data.APP_URL,
  isDatabaseConfigured: Boolean(parsedEnv.data.DATABASE_URL),
  isRedisConfigured: Boolean(
    parsedEnv.data.UPSTASH_REDIS_REST_URL &&
      parsedEnv.data.UPSTASH_REDIS_REST_TOKEN
  ),
  isGoogleAuthConfigured: Boolean(
    parsedEnv.data.BETTER_AUTH_SECRET &&
      parsedEnv.data.GOOGLE_CLIENT_ID &&
      parsedEnv.data.GOOGLE_CLIENT_SECRET &&
      parsedEnv.data.DATABASE_URL
  ),
  isBetterAuthSecretStrong: Boolean(
    parsedEnv.data.BETTER_AUTH_SECRET &&
      parsedEnv.data.BETTER_AUTH_SECRET.length >= 32
  ),
  isOpenRouterConfigured: Boolean(parsedEnv.data.OPENROUTER_API_KEY),
  isAnthropicConfigured: Boolean(parsedEnv.data.ANTHROPIC_API_KEY),
  isOpenAIConfigured: Boolean(parsedEnv.data.OPENAI_API_KEY),
} as const;

export type Env = typeof env;
