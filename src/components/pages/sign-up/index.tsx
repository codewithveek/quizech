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
      description="QuizSpin uses Google sign-in instead of a local sign-up form."
      currentPath="/sign-up"
      user={props.user}
    >
      <section class="page-header">
        <span class="eyebrow">No local passwords</span>
        <h1>There isn’t a traditional sign-up form here.</h1>
        <p class="lede">
          QuizSpin keeps onboarding deliberately light. The only account flow is
          Google OAuth, used when a player wants to save a score or track
          progress.
        </p>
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
          <div class="feature-kicker">Current runtime</div>
          <strong>
            {props.authConfigured
              ? "OAuth can be mounted"
              : "OAuth is waiting on secrets"}
          </strong>
          <p class="muted">
            {props.authConfigured
              ? "The server has enough configuration to expose Better Auth routes."
              : "Populate the auth environment variables and rerun the server to complete the Google flow."}
          </p>
        </div>
      </section>
    </PageLayout>
  );
}
