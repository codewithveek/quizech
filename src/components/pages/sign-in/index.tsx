import type { AuthenticatedUser } from "../../../types";
import { PageLayout } from "../layout";

interface SignInPageProps {
  user: AuthenticatedUser | null;
  authConfigured: boolean;
}

export function SignInPage(props: SignInPageProps) {
  return (
    <PageLayout
      title="QuizSpin Sign In"
      description="Google sign-in setup and leaderboard claim flow for QuizSpin."
      currentPath="/sign-in"
      user={props.user}
    >
      <section class="page-header">
        <span class="eyebrow">Optional authentication</span>
        <h1>Sign in with Google when you want the score to count.</h1>
        <p class="lede">
          Gameplay stays open. Authentication exists for one reason: saving
          runs, tracking progression, and showing up on the leaderboard.
        </p>
      </section>
      <section class="two-column">
        <div class="copy-card">
          <div class="feature-kicker">Runtime status</div>
          <strong>
            {props.authConfigured
              ? "Google OAuth is configured"
              : "Google OAuth still needs setup"}
          </strong>
          <p class="muted">
            {props.authConfigured
              ? "Better Auth is ready to mount at /api/auth and issue Google-backed sessions."
              : "Add DATABASE_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, and GOOGLE_CLIENT_SECRET to activate auth routes."}
          </p>
          <a class="cta cta-primary" href="/profile/settings">
            Open profile settings
          </a>
        </div>
        <div class="copy-card">
          <div class="feature-kicker">How the flow works</div>
          <strong>Leaderboard claims happen after the game.</strong>
          <p class="muted">
            Players can finish a session as guests, review the result, then sign
            in to attach that score to a persistent identity.
          </p>
          <p class="muted">
            When configured, Better Auth handles the session at{" "}
            <strong>/api/auth/*</strong> and the app reads it through middleware
            for leaderboard writes.
          </p>
        </div>
      </section>
    </PageLayout>
  );
}
