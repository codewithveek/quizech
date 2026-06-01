import { env } from "@/config/env";

export function getFrontendFlags() {
  return {
    authConfigured: env.isGoogleAuthConfigured,
    authSecretStrong: env.isBetterAuthSecretStrong,
    redisConfigured: env.isRedisConfigured,
    databaseConfigured: env.isDatabaseConfigured,
    aiConfigured:
      env.isOpenRouterConfigured ||
      env.isAnthropicConfigured ||
      env.isOpenAIConfigured,
    envFilesLoaded: env.loadedEnvFiles,
  } as const;
}
