import { headers } from "next/headers";
import type { AuthenticatedSession, AuthenticatedUser } from "@/types";
import { getAuthSession } from "@/lib/auth";

export interface AppSession {
  session: AuthenticatedSession;
  user: AuthenticatedUser;
}

export async function getServerSession(): Promise<AppSession | null> {
  return getAuthSession(await headers());
}
