import type { AuthenticatedUser } from "@/types";

export function getInitials(
  user: AuthenticatedUser | null,
  fallback = "Player"
) {
  const source = user?.name ?? user?.email ?? fallback;

  return source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function getHandle(user: AuthenticatedUser | null) {
  if (user?.email) {
    return `@${user.email.split("@")[0]?.slice(0, 14) ?? "player"}`;
  }

  if (user?.name) {
    return `@${user.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 14)}`;
  }

  return "@player";
}
