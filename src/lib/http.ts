import type { z } from "zod";
import { NextResponse } from "next/server";
import { AppError, BadRequestError } from "./errors";

export async function parseJsonBody<TSchema extends z.ZodTypeAny>(
  request: Request,
  schema: TSchema
): Promise<z.infer<TSchema>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new BadRequestError("Request body must be valid JSON.");
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new BadRequestError(
      "Request payload is invalid.",
      result.error.flatten()
    );
  }

  return result.data;
}

export function toErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      payload: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
  }

  console.error(error);
  return {
    statusCode: 500,
    payload: {
      code: "internal_server_error",
      message: "An unexpected error occurred.",
    },
  };
}

type RouteHandler<T = unknown> = (
  request: Request,
  context: T
) => Promise<Response>;

export function withErrorHandler<T>(handler: RouteHandler<T>): RouteHandler<T> {
  return async (request: Request, context: T) => {
    try {
      return await handler(request, context);
    } catch (error) {
      const { payload, statusCode } = toErrorResponse(error);
      return NextResponse.json(payload, { status: statusCode });
    }
  };
}
