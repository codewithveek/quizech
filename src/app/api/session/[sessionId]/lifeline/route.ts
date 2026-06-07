import { NextResponse } from "next/server";
import { SessionService } from "@/services/session.service";
import { withErrorHandler } from "@/lib/http";

const sessionService = new SessionService();

export const POST = withErrorHandler(async (
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) => {
  const { sessionId } = await params;
  const result = await sessionService.useLifeline(sessionId);
  return NextResponse.json(result);
});
