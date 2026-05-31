import { Hono } from "hono";
import { apiRoutes } from "./routes/api";
import { pagesRoutes } from "./routes/pages";
import { authSessionMiddleware } from "./lib/auth";
import { toErrorResponse } from "./lib/http";
import type { AppBindings } from "./types";

const app = new Hono<AppBindings>();

app.use("*", authSessionMiddleware);

app.route("/api", apiRoutes);
app.route("/", pagesRoutes);

app.notFound((c) => c.json({ message: "Route not found." }, 404));

app.onError((error, c) => {
  const { statusCode, payload } = toErrorResponse(error);
  return c.json(payload, statusCode as 400 | 401 | 404 | 409 | 429 | 500 | 503);
});

export { app };
export type AppType = typeof app;
