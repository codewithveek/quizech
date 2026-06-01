import { z } from "zod";
import { NextResponse } from "next/server";
import { CATEGORY_OPTIONS } from "@/config/game";
import { parseJsonBody, toErrorResponse } from "@/lib/http";
import { enforceSessionStartRateLimit } from "@/lib/rate-limit";
import { getRequestUser } from "@/lib/request-auth";
import { SessionService } from "@/services/session.service";
import type { CategorySlug } from "@/types";

export const runtime = "nodejs";

const sessionService = new SessionService();
const categoryValues = CATEGORY_OPTIONS.map((option) => option.slug) as [
  CategorySlug,
  ...CategorySlug[]
];
const categoryEnum = z.enum(categoryValues);

const startSessionSchema = z.object({
  mode: z.enum(["category", "alphabet", "speed", "random"]),
  category: categoryEnum.nullish(),
  alphabetLetter: z.string().trim().length(1).nullish(),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for") ??
      request.headers.get("x-real-ip") ??
      null;

    enforceSessionStartRateLimit(ip?.split(",")[0]?.trim() ?? null);

    const input = await parseJsonBody(request, startSessionSchema);
    const user = await getRequestUser(request);
    const result = await sessionService.startSession(input, user);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const { payload, statusCode } = toErrorResponse(error);
    return NextResponse.json(payload, { status: statusCode });
  }
}
