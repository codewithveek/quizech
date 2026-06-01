import { NextResponse } from "next/server";
import { LeaderboardService } from "@/services/leaderboard.service";
import { toErrorResponse } from "@/lib/http";

const leaderboardService = new LeaderboardService();

export async function GET() {
  try {
    const snapshot = await leaderboardService.getSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    const { payload, statusCode } = toErrorResponse(error);
    return NextResponse.json(payload, { status: statusCode });
  }
}
