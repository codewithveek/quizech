import { Hono } from "hono";
import { env } from "../config/env";
import { HomePage } from "../components/pages";
import { LeaderboardPage } from "../components/pages/leaderboard";
import { ProfileSettingsPage } from "../components/pages/profile/settings";
import { SignInPage } from "../components/pages/sign-in";
import { SignUpPage } from "../components/pages/sign-up";
import { LeaderboardService } from "../services/leaderboard.service";
import type { AppBindings } from "../types";

const app = new Hono<AppBindings>();
const leaderboardService = new LeaderboardService();

app.get("/", (c) =>
  c.html(
    HomePage({
      user: c.get("user"),
      authConfigured: env.isGoogleAuthConfigured,
      authSecretStrong: env.isBetterAuthSecretStrong,
      redisConfigured: env.isRedisConfigured,
      databaseConfigured: env.isDatabaseConfigured,
      aiConfigured:
        env.isOpenRouterConfigured ||
        env.isAnthropicConfigured ||
        env.isOpenAIConfigured,
      envFilesLoaded: env.loadedEnvFiles,
    })
  )
);

app.get("/leaderboard", async (c) => {
  const snapshot = await leaderboardService.getSnapshot();
  return c.html(LeaderboardPage({ snapshot, user: c.get("user") }));
});

app.get("/sign-in", (c) =>
  c.html(
    SignInPage({
      user: c.get("user"),
      authConfigured: env.isGoogleAuthConfigured,
    })
  )
);

app.get("/sign-up", (c) =>
  c.html(
    SignUpPage({
      user: c.get("user"),
      authConfigured: env.isGoogleAuthConfigured,
    })
  )
);

app.get("/profile", (c) =>
  c.html(
    ProfileSettingsPage({
      user: c.get("user"),
      authConfigured: env.isGoogleAuthConfigured,
    })
  )
);

app.get("/profile/settings", (c) =>
  c.html(
    ProfileSettingsPage({
      user: c.get("user"),
      authConfigured: env.isGoogleAuthConfigured,
    })
  )
);

export const pagesRoutes = app;
