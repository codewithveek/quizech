import { z } from "zod";
import { NextResponse } from "next/server";
import { SessionService } from "@/services/session.service";
import { parseJsonBody, toErrorResponse } from "@/lib/http";

export const runtime = "nodejs";

const sessionService = new SessionService();

const submitAnswerSchema = z.object({
  selectedOption: z.string().trim().min(1),
  timeTakenMs: z.number().int().nonnegative(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const input = await parseJsonBody(request, submitAnswerSchema);
    const result = await sessionService.submitAnswer(sessionId, input);
    return NextResponse.json(result);
  } catch (error) {
    const { payload, statusCode } = toErrorResponse(error);
    return NextResponse.json(payload, { status: statusCode });
  }
}
