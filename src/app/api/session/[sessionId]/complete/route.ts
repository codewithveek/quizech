import { z } from "zod";
import { NextResponse } from "next/server";
import { SessionService } from "@/services/session.service";
import { getRequestUser } from "@/lib/request-auth";
import { parseJsonBody, toErrorResponse } from "@/lib/http";

export const runtime = "nodejs";

const sessionService = new SessionService();

const completeSessionSchema = z.object({
  finalScore: z.number().int().nonnegative(),
  questionsAnswered: z.number().int().nonnegative(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const input = await parseJsonBody(request, completeSessionSchema);
    const user = await getRequestUser(request);

    const result = await sessionService.completeSession(sessionId, input, user);
    return NextResponse.json(result);
  } catch (error) {
    const { payload, statusCode } = toErrorResponse(error);
    return NextResponse.json(payload, { status: statusCode });
  }
}
