import { env } from "@/config/env";

export function getFrontendFlags() {
  return {
    authConfigured: false,
    authSecretStrong: false,
    redisConfigured: env.isRedisConfigured,
    databaseConfigured: env.isDatabaseConfigured,
    aiConfigured:
      env.isOpenRouterConfigured ||
      env.isAnthropicConfigured ||
      env.isOpenAIConfigured,
    envFilesLoaded: env.loadedEnvFiles,
  } as const;
}
