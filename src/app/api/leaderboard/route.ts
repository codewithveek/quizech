import { NextResponse } from "next/server";
import { LeaderboardService } from "@/services/leaderboard.service";
import { withErrorHandler } from "@/lib/http";

const leaderboardService = new LeaderboardService();

export const GET = withErrorHandler(async () => {
  const snapshot = await leaderboardService.getSnapshot();
  return NextResponse.json(snapshot);
});
