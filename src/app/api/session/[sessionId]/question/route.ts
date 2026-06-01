import { NextResponse } from "next/server";
import { SessionService } from "@/services/session.service";
import { toErrorResponse } from "@/lib/http";

export const runtime = "nodejs";

const sessionService = new SessionService();

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const result = await sessionService.getNextQuestion(sessionId);
    return NextResponse.json(result);
  } catch (error) {
    const { payload, statusCode } = toErrorResponse(error);
    return NextResponse.json(payload, { status: statusCode });
  }
}
