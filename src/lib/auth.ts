import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import * as schema from "@/db/schema";
import { getDb } from "@/db/db";
import { env } from "@/config/env";
import type { AuthenticatedSession, AuthenticatedUser } from "@/types";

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
  return Array.from(
    new Set([new URL(env.APP_URL).origin, new URL(env.BETTER_AUTH_URL).origin])
  );
}

function buildAuth() {
  const db = getDb();

  if (!db || !env.BETTER_AUTH_SECRET) {
    return null;
  }

  return betterAuth({
    appName: "QuizSpin",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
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

type AuthInstance = Exclude<ReturnType<typeof buildAuth>, null>;

let authInstance: AuthInstance | null | undefined;

export function getAuth() {
  if (authInstance !== undefined) {
    return authInstance;
  }

  authInstance = buildAuth();
  return authInstance;
}

export async function getAuthSession(headers: Headers): Promise<{
  session: AuthenticatedSession;
  user: AuthenticatedUser;
} | null> {
  const auth = getAuth();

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
