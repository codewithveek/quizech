import Link from "next/link";
import { profileSections } from "@/components/pages/profile";
import type { AuthenticatedUser } from "@/types";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { SignOutButton } from "@/components/auth/sign-out-button";

interface ProfileSettingsSurfaceProps {
  authConfigured: boolean;
  currentPath: string;
  user: AuthenticatedUser | null;
}

export function ProfileSettingsSurface({
  authConfigured,
  currentPath,
  user,
}: ProfileSettingsSurfaceProps) {
  return (
    <SiteShell currentPath={currentPath} user={user}>
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="frame-panel px-6 py-8 sm:px-8">
          <Badge variant="outline">Player locker</Badge>
          <h1 className="display-copy mt-5 max-w-4xl text-4xl sm:text-5xl">
            {user
              ? "Your runs, identity, and future unlocks live here."
              : "The locker opens once the score actually deserves a name."}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            {user
              ? "This side of the product should feel like a continuation of the game: calmer, more durable, and built for players who plan to come back stronger."
              : "Guest play remains the fast front door. This area is where the slower layer starts, the part that remembers who just played well."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Badge>{user ? "Signed in" : "Guest mode"}</Badge>
            <Badge variant="secondary">
              {authConfigured ? "Identity available" : "Auth offline"}
            </Badge>
          </div>
        </div>

        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Current player state</div>
          <div className="mt-4 rounded-[1.5rem] border border-white/8 bg-black/15 px-5 py-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="block text-xl text-white">
                  {user ? user.name ?? user.email ?? "Signed in" : "Guest play"}
                </strong>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {user
                    ? user.email ?? "QuizSpin player"
                    : authConfigured
                    ? "Google sign-in is ready when you want to claim the profile side of the product."
                    : "This build still behaves like a guest-first prototype for identity."}
                </p>
              </div>
              <span className="rounded-full bg-primary/14 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                {user ? "Active" : "Guest"}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {user ? (
              <>
                <Button asChild size="lg">
                  <Link href="/leaderboard">Check the board</Link>
                </Button>
                <SignOutButton />
              </>
            ) : authConfigured ? (
              <GoogleAuthButton
                callbackURL="/profile/settings"
                label="Continue with Google"
              />
            ) : (
              <Button asChild size="lg" variant="outline">
                <Link href="/">Back to home</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-4 lg:grid-cols-3">
        {profileSections.map((section) => (
          <article key={section.title} className="frame-panel-muted px-5 py-5">
            <div className="section-kicker">Profile area</div>
            <h2 className="mt-3 font-heading text-2xl text-white">
              {section.title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {section.description}
            </p>
          </article>
        ))}
      </section>
    </SiteShell>
  );
}
