/** @jsxImportSource hono/jsx */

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
      description="Player sign-in surface for saving QuizSpin runs and profile progress."
      currentPath="/sign-in"
      user={props.user}
    >
      <section class="page-header">
        <div class="hero-grid page-hero-grid">
          <div class="hero-panel hero-stage">
            <span class="eyebrow">Optional sign-in</span>
            <div class="hero-stack">
              <div class="feature-kicker">Claim your best runs</div>
              <h1 class="hero-title auth-title">
                {props.user
                  ? "You are already signed in and ready to keep the streak alive."
                  : "Sign in when the score deserves a name."}
              </h1>
            </div>
            <p class="hero-copy">
              Guest play stays open. Signing in is for keeping your standout
              scores, profile identity, and leaderboard history together.
            </p>
            <div class="cta-row">
              <a class="cta cta-primary" href="/profile/settings">
                Open player area
              </a>
              <a class="cta cta-secondary" href="/leaderboard">
                See rankings
              </a>
            </div>
          </div>
          <div class="copy-card auth-side-card">
            <div class="feature-kicker">Why players sign in</div>
            <div class="benefit-list">
              <div class="rule-item compact-rule">
                <span class="rule-index">1</span>
                <div>
                  <strong>Keep the name attached</strong>
                  <p class="muted">
                    Claim leaderboard runs instead of leaving them anonymous.
                  </p>
                </div>
              </div>
              <div class="rule-item compact-rule">
                <span class="rule-index">2</span>
                <div>
                  <strong>Carry progress forward</strong>
                  <p class="muted">
                    Your next strong session does not have to start from
                    nowhere.
                  </p>
                </div>
              </div>
              <div class="rule-item compact-rule">
                <span class="rule-index">3</span>
                <div>
                  <strong>Stay guest-first</strong>
                  <p class="muted">
                    Nothing blocks the first round, identity only matters when
                    you want it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="two-column">
        <div class="copy-card">
          <div class="feature-kicker">Player access</div>
          <strong>
            {props.authConfigured
              ? "The sign-in lane is available"
              : "Sign-in is not open on this build yet"}
          </strong>
          <p class="muted">
            {props.authConfigured
              ? "Use it when you want your runs, profile, and future progression kept under one identity."
              : "You can still play as a guest right now, then come back to claim the identity side once it is available."}
          </p>
          <a
            class="cta cta-primary"
            href={props.authConfigured ? "/profile/settings" : "/"}
          >
            {props.authConfigured ? "Go to profile" : "Back to home"}
          </a>
        </div>
        <div class="copy-card">
          <div class="feature-kicker">How it fits the game</div>
          <strong>Play first, claim second.</strong>
          <p class="muted">
            Players can finish a session as guests, review the result, then sign
            in to attach the run to a persistent identity.
          </p>
          <p class="muted">
            That keeps the front door fast, while still giving strong players a
            reason to come back and own the board.
          </p>
        </div>
      </section>
    </PageLayout>
  );
}
