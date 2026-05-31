import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { Hono } from "hono";
import { apiRoutes } from "./routes/api";
import { pagesRoutes } from "./routes/pages";
import { authSessionMiddleware } from "./lib/auth";
import { toErrorResponse } from "./lib/http";
import type { AppBindings } from "./types";

const app = new Hono<AppBindings>();

app.get("/assets/:assetName", async (c) => {
  const assetName = c.req.param("assetName");
  const assetPath = resolve(process.cwd(), "dist", "public", assetName);

  try {
    const asset = await readFile(assetPath);
    const extension = extname(assetName).toLowerCase();
    const contentType =
      extension === ".js"
        ? "application/javascript; charset=utf-8"
        : extension === ".css"
        ? "text/css; charset=utf-8"
        : "application/octet-stream";

    return new Response(asset, {
      headers: {
        "content-type": contentType,
        "cache-control": "no-cache",
      },
    });
  } catch {
    return c.json(
      {
        message:
          "Asset not found. Run yarn build or yarn dev so the client bundle is emitted into dist/public.",
      },
      404
    );
  }
});

app.use("*", authSessionMiddleware);

app.route("/api", apiRoutes);
app.route("/", pagesRoutes);

app.notFound((c) => c.json({ message: "Route not found." }, 404));

app.onError((error, c) => {
  const { statusCode, payload } = toErrorResponse(error);
  return c.json(payload, statusCode as 400 | 401 | 404 | 409 | 429 | 500 | 503);
});

export { app };
export default app;
export type AppType = typeof app;
