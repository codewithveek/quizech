import { z } from "zod";
import { NextResponse } from "next/server";
import { SessionService } from "@/services/session.service";
import { parseJsonBody, withErrorHandler } from "@/lib/http";

const sessionService = new SessionService();

const submitAnswerSchema = z.object({
  selectedOption: z.string().trim().min(1),
  timeTakenMs: z.number().int().nonnegative(),
});

export const POST = withErrorHandler(async (
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) => {
  const { sessionId } = await params;
  const input = await parseJsonBody(request, submitAnswerSchema);
  const result = await sessionService.submitAnswer(sessionId, input);
  return NextResponse.json(result);
});
