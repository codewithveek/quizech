import type { LeaderboardEntry } from "@/types";
import { apiFetch } from "./fetcher";
import { isWithinDays } from "@/lib/utils";

export interface ProfileStats {
  totalQuizzes: number;
  winStreak: number;
  highScore: number;
  highScoreScore: number;
  highScoreMode: string | null;
  recent: LeaderboardEntry[];
}

const EMPTY_STATS: ProfileStats = {
  totalQuizzes: 0,
  winStreak: 0,
  highScore: 0,
  highScoreScore: 0,
  highScoreMode: null,
  recent: [],
};

export function emptyProfileStats(): ProfileStats {
  return { ...EMPTY_STATS };
}

export async function getProfileStats(userId: string): Promise<ProfileStats> {
  try {
    const snapshot = await apiFetch<{
      allTime: LeaderboardEntry[];
      daily: LeaderboardEntry[];
    }>("/api/leaderboard");

    const userEntries = snapshot.allTime.filter(
      (entry) => entry.userId === userId
    );
    const userMonthly = snapshot.allTime.filter(
      (entry) =>
        entry.userId === userId && isWithinDays(entry.createdAt, 30)
    );

    const top = [...userEntries].sort((a, b) => b.score - a.score)[0];

    return {
      totalQuizzes: userEntries.length,
      winStreak: userMonthly.length > 0 ? userMonthly[0]?.score ?? 0 : 0,
      highScore: top?.score ?? 0,
      highScoreScore: top?.score ?? 0,
      highScoreMode: top?.mode ?? null,
      recent: userEntries.slice(0, 5),
    };
  } catch {
    return emptyProfileStats();
  }
}
