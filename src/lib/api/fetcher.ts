import { headers } from "next/headers";

const defaultApiOrigin = "http://localhost:3000";

function trimTrailingSlash(value: string) {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export class ApiRequestError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}) {
  const requestHeaders = new Headers(init.headers);
  const incomingHeaders = await headers();
  const cookie = incomingHeaders.get("cookie");
  const forwardedHost =
    incomingHeaders.get("x-forwarded-host") ?? incomingHeaders.get("host");
  const forwardedProto =
    incomingHeaders.get("x-forwarded-proto") ??
    (forwardedHost?.includes("localhost") ? "http" : "https");

  if (cookie && !requestHeaders.has("cookie")) {
    requestHeaders.set("cookie", cookie);
  }

  if (forwardedHost && !requestHeaders.has("x-forwarded-host")) {
    requestHeaders.set("x-forwarded-host", forwardedHost);
  }

  if (forwardedProto && !requestHeaders.has("x-forwarded-proto")) {
    requestHeaders.set("x-forwarded-proto", forwardedProto);
  }

  const requestOrigin = forwardedHost
    ? `${forwardedProto ?? "https"}://${forwardedHost}`
    : process.env.APP_URL ?? defaultApiOrigin;

  let response: Response;

  try {
    response = await fetch(
      `${trimTrailingSlash(requestOrigin)}${path}`,
      {
        ...init,
        headers: requestHeaders,
        cache: init.cache ?? "no-store",
      }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? `Unable to reach API service: ${error.message}`
        : "Unable to reach API service.";

    throw new ApiRequestError(message, 503);
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? ((await response.json()) as unknown)
    : null;

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Request failed with status ${response.status}.`;

    throw new ApiRequestError(message, response.status);
  }

  return payload as T;
}
