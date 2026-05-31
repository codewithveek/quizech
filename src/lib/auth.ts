import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { Context, MiddlewareHandler } from "hono";
import { env } from "../config/env";
import { getDb } from "../db/db";
import type {
  AppBindings,
  AuthenticatedSession,
  AuthenticatedUser,
} from "../types";

function buildAuth() {
  const db = getDb();
  if (!db || !env.isGoogleAuthConfigured) {
    return null;
  }

  return betterAuth({
    appName: "QuizSpin",
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET!,
    database: drizzleAdapter(db, { provider: "mysql" }),
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID!,
        clientSecret: env.GOOGLE_CLIENT_SECRET!,
      },
    },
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
      storeSessionInDatabase: true,
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    account: {
      encryptOAuthTokens: true,
    },
    trustedOrigins: [env.APP_URL],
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

type AuthInstance = NonNullable<ReturnType<typeof buildAuth>>;

let authInstance: AuthInstance | null | undefined;

export function getAuth() {
  if (authInstance !== undefined) {
    return authInstance;
  }

  authInstance = buildAuth();

  return authInstance;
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

export const authSessionMiddleware: MiddlewareHandler<AppBindings> = async (
  c,
  next
) => {
  const auth = getAuth();

  if (!auth) {
    c.set("user", null);
    c.set("session", null);
    await next();
    return;
  }

  const sessionResult = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!sessionResult) {
    c.set("user", null);
    c.set("session", null);
    await next();
    return;
  }

  c.set("user", mapUser(sessionResult.user));
  c.set("session", mapSession(sessionResult.session));
  await next();
};

export function getCurrentUser(c: Context<AppBindings>) {
  return c.get("user");
}
