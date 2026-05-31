import type { LeaderboardSnapshot } from "@/types";
import { apiFetch } from "./fetcher";

export function getLeaderboardSnapshot() {
  return apiFetch<LeaderboardSnapshot>("/api/leaderboard");
}

export function emptyLeaderboardSnapshot(): LeaderboardSnapshot {
  return {
    allTime: [],
    daily: [],
  };
}
