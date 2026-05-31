import type { Context } from "hono";
import type { z } from "zod";
import { AppError, BadRequestError } from "./errors";

export async function parseJsonBody<TSchema extends z.ZodTypeAny>(
  c: Context,
  schema: TSchema
): Promise<z.infer<TSchema>> {
  let body: unknown;

  try {
    body = await c.req.json();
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
