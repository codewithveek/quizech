/** @jsxImportSource hono/jsx */

import type { AuthenticatedUser } from "../../../../types";
import { profileSections } from "../index";
import { PageLayout } from "../../layout";

interface ProfileSettingsPageProps {
  user: AuthenticatedUser | null;
  authConfigured: boolean;
}

export function ProfileSettingsPage(props: ProfileSettingsPageProps) {
  return (
    <PageLayout
      title="QuizSpin Profile Settings"
      description="Player profile surface for QuizSpin streaks, identity, and future progression."
      currentPath="/profile/settings"
      user={props.user}
    >
      <section class="page-header">
        <div class="hero-grid page-hero-grid">
          <div class="hero-panel hero-stage">
            <span class="eyebrow">Player locker</span>
            <div class="hero-stack">
              <div class="feature-kicker">Profile and momentum</div>
              <h1 class="hero-title auth-title">
                {props.user
                  ? "Your runs, identity, and future unlocks live here."
                  : "Your player locker opens after sign-in."}
              </h1>
            </div>
            <p class="hero-copy">
              {props.user
                ? "A strong profile should feel like a continuation of the game, not an admin panel. This space keeps your identity and future progression in one calmer place."
                : "Guest play is still the front door. Sign in when you want your best sessions and longer-term progress held under one name."}
            </p>
          </div>
          <div class="copy-card profile-side-card">
            <div class="feature-kicker">Current player state</div>
            <div class="player-summary">
              <div>
                <strong>
                  {props.user
                    ? props.user.name ?? props.user.email ?? "Signed in"
                    : "Guest play"}
                </strong>
                <span class="metric-subtle">
                  {props.user
                    ? props.user.email ?? "QuizSpin player"
                    : props.authConfigured
                    ? "Identity is available when you want to claim the profile side."
                    : "The game remains fully playable without a profile on this build."}
                </span>
              </div>
              <span class="pill-badge">{props.user ? "Active" : "Guest"}</span>
            </div>
          </div>
        </div>
      </section>
      <section class="two-column">
        <div class="copy-card player-locker">
          <div class="feature-kicker">What this area should hold</div>
          <strong>
            {props.user
              ? "A calmer view of your quiz identity."
              : "A space waiting for your name to matter."}
          </strong>
          <p class="muted">
            {props.user
              ? "Your best sessions, claimed scores, and player preferences belong here once the gameplay loop turns into habit."
              : "The home page handles urgency. This area is for the slower layer, the part that remembers who just played well."}
          </p>
        </div>
        <div class="profile-grid">
          {profileSections.map((section) => (
            <div class="feature-card">
              <div class="feature-kicker">Profile area</div>
              <strong>{section.title}</strong>
              <p class="muted">{section.description}</p>
            </div>
          ))}
        </div>
      </section>
    </PageLayout>
  );
}
