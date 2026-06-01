import { NextResponse } from "next/server";

export const runtime = "nodejs";

async function handleAuthRequest(request: Request) {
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

export const GET = handleAuthRequest;
export const POST = handleAuthRequest;
export const PUT = handleAuthRequest;
export const PATCH = handleAuthRequest;
export const DELETE = handleAuthRequest;
export const OPTIONS = handleAuthRequest;
