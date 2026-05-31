import { Hono } from "hono";
import { getAuth } from "../../lib/auth";
import type { AppBindings } from "../../types";
import { leaderboardRoutes } from "./leaderboard";
import { sessionRoutes } from "./session";

const app = new Hono<AppBindings>();

app.get("/", (c) =>
  c.json({
    app: "QuizSpin API",
    status: "ok",
    routes: [
      "GET /api/leaderboard",
      "POST /api/session/start",
      "GET /api/session/:sessionId/question",
      "POST /api/session/:sessionId/answer",
      "POST /api/session/:sessionId/lifeline",
      "POST /api/session/:sessionId/complete",
    ],
  })
);

app.on(["GET", "POST", "OPTIONS"], "/auth/*", async (c) => {
  const auth = getAuth();

  if (!auth) {
    return c.json(
      {
        message:
          "Authentication is not configured. Provide DATABASE_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, and GOOGLE_CLIENT_SECRET.",
      },
      503
    );
  }

  return auth.handler(c.req.raw);
});

app.route("/session", sessionRoutes);
app.route("/leaderboard", leaderboardRoutes);

export const apiRoutes = app;
