import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getOrCreateAuth } from "@/lib/auth";

const auth = getOrCreateAuth();

async function unavailableAuthHandler(request: Request) {
  const requestPath = new URL(request.url).pathname;

  if (requestPath.endsWith("/get-session")) {
    return NextResponse.json(null, { status: 200 });
  }

  return NextResponse.json(
    {
      message:
        "Authentication API is currently unavailable in this build. Continue in guest mode.",
    },
    { status: 503 }
  );
}

const handlers = auth
  ? toNextJsHandler(auth)
  : {
      GET: unavailableAuthHandler,
      POST: unavailableAuthHandler,
    };

export const GET = handlers.GET;
export const POST = handlers.POST;
