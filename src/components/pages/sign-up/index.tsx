/** @jsxImportSource hono/jsx */

import type { AuthenticatedUser } from "../../../types";
import { PageLayout } from "../layout";

interface SignUpPageProps {
  user: AuthenticatedUser | null;
  authConfigured: boolean;
}

export function SignUpPage(props: SignUpPageProps) {
  return (
    <PageLayout
      title="QuizSpin Account Flow"
      description="QuizSpin keeps account creation light and folded into the player flow."
      currentPath="/sign-up"
      user={props.user}
    >
      <section class="page-header">
        <div class="hero-grid page-hero-grid">
          <div class="hero-panel hero-stage">
            <span class="eyebrow">No long signup</span>
            <div class="hero-stack">
              <div class="feature-kicker">Low-friction onboarding</div>
              <h1 class="hero-title auth-title">
                There is no heavy account form standing between you and the
                quiz.
              </h1>
            </div>
            <p class="hero-copy">
              QuizSpin keeps the first visit light. The point is to get into a
              round quickly, then add identity later if the score is worth
              holding onto.
            </p>
            <div class="cta-row">
              <a class="cta cta-primary" href="/">
                Start playing
              </a>
              <a class="cta cta-secondary" href="/sign-in">
                Open sign-in
              </a>
            </div>
          </div>
          <div class="copy-card auth-side-card">
            <div class="feature-kicker">What this avoids</div>
            <div class="benefit-list">
              <div class="rule-item compact-rule">
                <span class="rule-index">1</span>
                <div>
                  <strong>No early drop-off</strong>
                  <p class="muted">
                    Players do not have to earn permission before they try the
                    game.
                  </p>
                </div>
              </div>
              <div class="rule-item compact-rule">
                <span class="rule-index">2</span>
                <div>
                  <strong>No extra ceremony</strong>
                  <p class="muted">
                    The account layer stays behind the fun instead of replacing
                    it.
                  </p>
                </div>
              </div>
              <div class="rule-item compact-rule">
                <span class="rule-index">3</span>
                <div>
                  <strong>Identity arrives with purpose</strong>
                  <p class="muted">
                    A player signs in to keep progress, not just to satisfy a
                    form.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="two-column">
        <div class="copy-card">
          <div class="feature-kicker">Why it stays simple</div>
          <strong>Lower friction, faster play.</strong>
          <p class="muted">
            No passwords, no email verification screens, no sign-up abandonment
            before a player even touches the spinner.
          </p>
        </div>
        <div class="copy-card">
          <div class="feature-kicker">Current access</div>
          <strong>
            {props.authConfigured
              ? "Player sign-in is available"
              : "This build is guest-first for now"}
          </strong>
          <p class="muted">
            {props.authConfigured
              ? "Use the sign-in flow whenever you want to keep scores, profile progress, and later rewards connected."
              : "You can still play the full front-door experience without an account while the identity layer stays out of the way."}
          </p>
        </div>
      </section>
    </PageLayout>
  );
}
