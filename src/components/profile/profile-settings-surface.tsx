import Link from "next/link";
import type { AuthenticatedUser } from "@/types";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { profileSections } from "./sections";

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
          <Badge variant="outline">Profile</Badge>
          <h1 className="display-copy mt-5 max-w-4xl text-4xl sm:text-5xl">
            {user
              ? "Manage your player account."
              : "Sign in to manage your account."}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            {user
              ? "Update your identity, review account status, and control session preferences."
              : "Guest mode is active. Authenticate to save profile and leaderboard ownership."}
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
          <div className="mt-4 rounded-2xl border border-border bg-muted px-5 py-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <strong className="block text-xl text-foreground">
                  {user ? user.name ?? user.email ?? "Signed in" : "Guest play"}
                </strong>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {user
                    ? user.email ?? "QuizSpin player"
                    : authConfigured
                    ? "Google sign-in is available."
                    : "Authentication is not configured."}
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
                  <Link href="/leaderboard">Open leaderboard</Link>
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
                <Link href="/quiz">Play as guest</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-4 lg:grid-cols-3">
        {profileSections.map((section) => (
          <article key={section.title} className="frame-panel-muted px-5 py-5">
            <div className="section-kicker">Profile area</div>
            <h2 className="mt-3 font-heading text-2xl text-foreground">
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
