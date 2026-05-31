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
          <Badge variant="outline">Low-friction onboarding</Badge>
          <h1 className="display-copy mt-5 max-w-4xl text-4xl sm:text-5xl">
            There is still no heavy signup ceremony between the player and the
            quiz.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            The point is to get someone into a round quickly, then let identity
            arrive with purpose. Signup belongs after delight, not before it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/">Start playing</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/sign-in">Open sign-in</Link>
            </Button>
          </div>
        </div>

        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Current access</div>
          <h2 className="mt-3 font-heading text-3xl text-white">
            {flags.authConfigured
              ? "Identity is available without turning the page into a form wall."
              : "The guest-first flow is still the whole product right now."}
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {flags.authConfigured
              ? "When you do want a persistent identity, Google sign-in is the cleanest possible bridge into the profile side."
              : "You can still play the live round loop without an account while auth stays offline."}
          </p>

          {flags.authConfigured ? (
            <div className="mt-5">
              <GoogleAuthButton
                callbackURL="/profile/settings"
                label={
                  session
                    ? "Continue with Google"
                    : "Create identity with Google"
                }
              />
            </div>
          ) : null}
        </div>
      </section>
    </SiteShell>
  );
}
