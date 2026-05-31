import { env } from "../config/env";
import { AppError } from "./errors";

const ipStore = new Map<string, number[]>();

export function enforceSessionStartRateLimit(ipAddress: string | null): void {
  if (!ipAddress) {
    return;
  }

  const now = Date.now();
  const windowStart = now - env.SESSION_START_RATE_LIMIT_WINDOW_MS;
  const history = ipStore.get(ipAddress) ?? [];
  const recentHistory = history.filter((timestamp) => timestamp >= windowStart);

  if (recentHistory.length >= env.SESSION_START_RATE_LIMIT_MAX) {
    throw new AppError(
      429,
      "rate_limited",
      "Too many sessions started from this IP. Please try again later."
    );
  }

  recentHistory.push(now);
  ipStore.set(ipAddress, recentHistory);
}
