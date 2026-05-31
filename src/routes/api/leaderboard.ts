import { Hono } from "hono";
import { LeaderboardService } from "../../services/leaderboard.service";
import type { AppBindings } from "../../types";

const app = new Hono<AppBindings>();
const leaderboardService = new LeaderboardService();

app.get("/", async (c) => {
  const snapshot = await leaderboardService.getSnapshot();
  return c.json(snapshot);
});

export const leaderboardRoutes = app;
