import Link from "next/link";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/api/auth";
import { getFrontendFlags } from "@/lib/frontend-flags";

export default async function SignInPage() {
  const [session, flags] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
  ]);

  return (
    <SiteShell currentPath="/sign-in" user={session?.user ?? null}>
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="frame-panel px-6 py-8 sm:px-8">
          <Badge variant="outline">Optional sign-in</Badge>
          <h1 className="display-copy mt-5 max-w-4xl text-4xl sm:text-5xl">
            {session
              ? "You are already signed in and ready to keep the streak alive."
              : "Sign in when the score actually deserves a name."}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Guest play stays open. Identity exists for keeping standout runs,
            profile continuity, and future progression in one place without
            slowing down the first visit.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/profile/settings">Open player area</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/leaderboard">See rankings</Link>
            </Button>
          </div>
        </div>

        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Player access</div>
          <h2 className="mt-3 font-heading text-3xl text-white">
            {flags.authConfigured
              ? "Google sign-in is available on this build."
              : "This build is still guest-first right now."}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {flags.authConfigured
              ? "Use it when you want your runs, profile, and future progression tied to one identity."
              : "You can still play the full front-door experience while authentication stays offline."}
          </p>

          <div className="mt-5 space-y-4">
            {flags.authConfigured ? (
              <GoogleAuthButton
                callbackURL="/profile/settings"
                label={session ? "Continue with Google" : "Sign in with Google"}
              />
            ) : (
              <Button className="w-full" disabled size="lg" type="button">
                Sign-in unavailable on this build
              </Button>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
