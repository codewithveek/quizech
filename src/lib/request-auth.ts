import type { AuthenticatedUser } from "@/types";
import { getAuthSession } from "@/lib/auth";

export async function getRequestUser(
  request: Request
): Promise<AuthenticatedUser | null> {
  const session = await getAuthSession(request.headers);
  return session?.user ?? null;
}
