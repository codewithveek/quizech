import type { AuthenticatedSession, AuthenticatedUser } from "@/types";
import { ApiRequestError, apiFetch } from "./fetcher";

interface BetterAuthSessionResponse {
  session: {
    id: string;
    expiresAt?: string | null;
  };
  user: {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
  };
}

export interface AppSession {
  session: AuthenticatedSession;
  user: AuthenticatedUser;
}

export async function getServerSession(): Promise<AppSession | null> {
  try {
    const payload = await apiFetch<BetterAuthSessionResponse | null>(
      "/api/auth/get-session"
    );

    if (!payload) {
      return null;
    }

    return {
      session: {
        id: payload.session.id,
        expiresAt: payload.session.expiresAt ?? null,
      },
      user: {
        id: payload.user.id,
        email: payload.user.email ?? null,
        name: payload.user.name ?? null,
        image: payload.user.image ?? null,
      },
    };
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 503) {
      return null;
    }

    throw error;
  }
}
