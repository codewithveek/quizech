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
      description="Profile and configuration surface for authenticated QuizSpin players."
      currentPath="/profile/settings"
      user={props.user}
    >
      <section class="page-header">
        <span class="eyebrow">Player settings</span>
        <h1>
          {props.user
            ? "Profile and progression"
            : "Profile setup starts after sign-in"}
        </h1>
        <p class="lede">
          {props.user
            ? "Your account becomes meaningful once scores can be claimed, ranked, and carried forward across sessions."
            : "This screen is ready for the signed-in player profile flow, but it currently reflects guest mode because no authenticated session is present."}
        </p>
      </section>
      <section class="two-column">
        <div class="copy-card">
          <div class="feature-kicker">Session state</div>
          <strong>
            {props.user
              ? props.user.name ?? props.user.email ?? "Signed in"
              : "Guest mode"}
          </strong>
          <p class="muted">
            {props.user
              ? `Authenticated as ${props.user.email ?? "a QuizSpin player"}.`
              : props.authConfigured
              ? "Google auth is configured; complete the OAuth flow to attach identity and progression to your runs."
              : "Auth routes are not active yet. Add the Better Auth and Google environment variables first."}
          </p>
        </div>
        <div class="stack">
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
