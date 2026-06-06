import Link from "next/link";
import {
  ArrowLeft,
  LogOut,
  Settings as SettingsIcon,
  UserRound,
} from "lucide-react";
import type { AuthenticatedUser } from "@/types";
import { SiteShell } from "@/components/layout/site-shell";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { SignOutButton } from "@/components/auth/sign-out-button";

interface ProfileSettingsPageProps {
  authConfigured: boolean;
  currentPath: string;
  user: AuthenticatedUser | null;
}

function getInitials(user: AuthenticatedUser | null) {
  const source = user?.name ?? user?.email ?? "Player";
  return source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ProfileSettingsPageSurface({
  authConfigured,
  currentPath,
  user,
}: ProfileSettingsPageProps) {
  return (
    <SiteShell currentPath={currentPath} user={user}>
      <div className="mx-auto max-w-md space-y-5">
        <header className="flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="font-heading text-2xl text-foreground">Settings</h1>
        </header>

        <section className="rounded-3xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/12 text-primary">
              {user ? getInitials(user) : <UserRound className="h-5 w-5" />}
            </span>
            <div className="min-w-0">
              <div className="truncate font-semibold text-foreground">
                {user?.name ?? "Guest Player"}
              </div>
              <div className="truncate text-sm text-muted-foreground">
                {user?.email ?? "Sign in to manage your account"}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card">
          <ul className="divide-y divide-border text-sm">
            <li className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-2xl bg-muted text-muted-foreground">
                  <SettingsIcon className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-medium text-foreground">Preferences</div>
                  <div className="text-xs text-muted-foreground">
                    Sound, motion, and language
                  </div>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">Soon</span>
            </li>
            <li className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-2xl bg-muted text-muted-foreground">
                  <UserRound className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-medium text-foreground">Account</div>
                  <div className="text-xs text-muted-foreground">
                    Identity and authentication
                  </div>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">
                {user ? "Active" : "Guest"}
              </span>
            </li>
          </ul>
        </section>

        <section className="rounded-3xl border border-border bg-card p-5">
          {user ? (
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Sign out of this device.
              </div>
              <SignOutButton />
            </div>
          ) : authConfigured ? (
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Sign in to save your stats and leaderboard runs.
              </div>
              <GoogleAuthButton
                callbackURL="/profile"
                label="Continue with Google"
              />
              <Link
                href="/quiz"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Play as guest
                <LogOut className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <Link
              href="/quiz"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_6px_18px_oklch(0.62_0.185_36_/_0.28)] transition-colors hover:bg-primary/90"
            >
              Start a round
            </Link>
          )}
        </section>
      </div>
    </SiteShell>
  );
}
