import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { Redis } from "@upstash/redis";
import * as schema from "@/db/schema";
import { getDb } from "@/db/db";
import { env } from "@/config/env";
import type { AuthenticatedSession, AuthenticatedUser } from "@/types";

function buildSecondaryStorage() {
  if (!env.isRedisConfigured) {
    return undefined;
  }

  const redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL!,
    token: env.UPSTASH_REDIS_REST_TOKEN!,
  });

  return {
    get: async (key: string) => {
      const value = await redis.get<string>(key);
      return value ?? null;
    },
    set: async (key: string, value: string, ttl?: number) => {
      if (ttl) {
        await redis.set(key, value, { ex: ttl });
      } else {
        await redis.set(key, value);
      }
    },
    delete: async (key: string) => {
      await redis.del(key);
    },
  };
}

function mapUser(user: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
}): AuthenticatedUser {
  return {
    id: user.id,
    email: user.email ?? null,
    name: user.name ?? null,
    image: user.image ?? null,
  };
}

function mapSession(session: {
  id: string;
  expiresAt?: Date | string | null;
}): AuthenticatedSession {
  return {
    id: session.id,
    expiresAt: session.expiresAt ?? null,
  };
}

function getTrustedOrigins() {
  const origins = [
    new URL(env.APP_URL).origin,
    new URL(env.BETTER_AUTH_URL).origin,
  ];
  if (env.NODE_ENV !== "production") {
    origins.push(`http://localhost:${process.env.PORT ?? 3800}`);
  }
  return Array.from(new Set(origins));
}

function createAuthInstance() {
  const db = getDb();

  if (!db || !env.BETTER_AUTH_SECRET) {
    return null;
  }

  const secondaryStorage = buildSecondaryStorage();

  return betterAuth({
    appName: "QuizSpin",
    secondaryStorage,
    database: drizzleAdapter(db, {
      provider: "mysql",
      schema,
    }),
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          }
        : undefined,
    user: {
      modelName: "users",
      fields: {
        image: "avatarUrl",
        emailVerified: "emailVerified",
        createdAt: "createdAt",
        updatedAt: "updatedAt",
      },
    },
    session: {
      modelName: "sessions",
      fields: {
        userId: "userId",
        expiresAt: "expiresAt",
        ipAddress: "ipAddress",
        userAgent: "userAgent",
        createdAt: "createdAt",
        updatedAt: "updatedAt",
      },
      storeSessionInDatabase: true,
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    account: {
      modelName: "accounts",
      fields: {
        userId: "userId",
        accountId: "accountId",
        providerId: "providerId",
        accessToken: "accessToken",
        refreshToken: "refreshToken",
        accessTokenExpiresAt: "accessTokenExpiresAt",
        refreshTokenExpiresAt: "refreshTokenExpiresAt",
        idToken: "idToken",
        createdAt: "createdAt",
        updatedAt: "updatedAt",
      },
      encryptOAuthTokens: true,
    },
    verification: {
      modelName: "verifications",
      fields: {
        expiresAt: "expiresAt",
        createdAt: "createdAt",
        updatedAt: "updatedAt",
      },
    },
    trustedOrigins: getTrustedOrigins(),
    rateLimit: {
      enabled: true,
      window: 60,
      max: 10,
      storage: env.isRedisConfigured ? "secondary-storage" : "memory",
      customRules: {
        "/api/auth/sign-in/social": {
          window: 60,
          max: 5,
        },
      },
    },
    advanced: {
      useSecureCookies: env.NODE_ENV === "production",
      database: {
        generateId: "uuid",
      },
      ipAddress: {
        ipAddressHeaders: ["x-forwarded-for", "x-real-ip"],
      },
    },
  });
}

type AuthInstance = Exclude<ReturnType<typeof createAuthInstance>, null>;

let authInstance: AuthInstance | null | undefined;

export function getOrCreateAuth() {
  if (authInstance !== undefined) {
    return authInstance;
  }

  authInstance = createAuthInstance();
  return authInstance;
}

export async function getAuthSession(headers: Headers): Promise<{
  session: AuthenticatedSession;
  user: AuthenticatedUser;
} | null> {
  const auth = getOrCreateAuth();

  if (!auth) {
    return null;
  }

  const sessionResult = await auth.api.getSession({ headers });

  if (!sessionResult) {
    return null;
  }

  return {
    session: mapSession(sessionResult.session),
    user: mapUser(sessionResult.user),
  };
}
