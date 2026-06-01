import type { AuthenticatedUser } from "@/types";

interface BetterAuthSessionPayload {
  user?: {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
  };
}

export async function getRequestUser(
  request: Request
): Promise<AuthenticatedUser | null> {
  const cookie = request.headers.get("cookie");

  if (!cookie) {
    return null;
  }

  const origin = new URL(request.url).origin;
  const sessionResponse = await fetch(`${origin}/api/auth/get-session`, {
    method: "GET",
    cache: "no-store",
    headers: {
      cookie,
      ...(request.headers.get("x-forwarded-host")
        ? { "x-forwarded-host": request.headers.get("x-forwarded-host")! }
        : {}),
      ...(request.headers.get("x-forwarded-proto")
        ? {
            "x-forwarded-proto": request.headers.get("x-forwarded-proto")!,
          }
        : {}),
    },
  });

  if (!sessionResponse.ok) {
    return null;
  }

  const payload = (await sessionResponse.json()) as BetterAuthSessionPayload | null;
  if (!payload?.user?.id) {
    return null;
  }

  return {
    id: payload.user.id,
    email: payload.user.email ?? null,
    name: payload.user.name ?? null,
    image: payload.user.image ?? null,
  };
}
