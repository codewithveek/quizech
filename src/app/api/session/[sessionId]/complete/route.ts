import { z } from "zod";
import { NextResponse } from "next/server";
import { SessionService } from "@/services/session.service";
import { getRequestUser } from "@/lib/request-auth";
import { parseJsonBody, withErrorHandler } from "@/lib/http";

const sessionService = new SessionService();

const completeSessionSchema = z.object({
  finalScore: z.number().int().nonnegative(),
  questionsAnswered: z.number().int().nonnegative(),
});

export const POST = withErrorHandler(async (
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) => {
  const { sessionId } = await params;
  const input = await parseJsonBody(request, completeSessionSchema);
  const user = await getRequestUser(request);

  const result = await sessionService.completeSession(sessionId, input, user);
  return NextResponse.json(result);
});
