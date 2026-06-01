import Link from "next/link";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/api/auth";
import { getFrontendFlags } from "@/lib/frontend-flags";

export default async function SignUpPage() {
  const [session, flags] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
  ]);

  return (
    <SiteShell currentPath="/sign-up" user={session?.user ?? null}>
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="frame-panel px-6 py-8 sm:px-8">
          <Badge variant="outline">Create account</Badge>
          <h1 className="display-copy mt-5 max-w-4xl text-4xl sm:text-5xl">
            Create a player identity.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Use Google sign-in to persist your profile and leaderboard entries.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/quiz">Start playing</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </div>
        </div>

        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Current access</div>
          <h2 className="mt-3 font-heading text-3xl text-foreground">
            {flags.authConfigured
              ? "Google auth is available."
              : "Auth provider is not configured."}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {flags.authConfigured
              ? "Create an identity now or continue as guest."
              : "Add auth configuration to enable account creation."}
          </p>

          {flags.authConfigured ? (
            <div className="mt-5">
              <GoogleAuthButton
                callbackURL="/profile/settings"
                label={
                  session
                    ? "Continue with Google"
                    : "Create account with Google"
                }
              />
            </div>
          ) : null}
        </div>
      </section>
    </SiteShell>
  );
}
