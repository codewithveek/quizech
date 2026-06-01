import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    app: "QuizSpin API",
    status: "ok",
    routes: [
      "GET /api/leaderboard",
      "POST /api/session/start",
      "GET /api/session/:sessionId/question",
      "POST /api/session/:sessionId/answer",
      "POST /api/session/:sessionId/lifeline",
      "POST /api/session/:sessionId/complete",
    ],
  });
}
