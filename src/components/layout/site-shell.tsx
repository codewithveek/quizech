import Link from "next/link";
import { BrainCircuit, Trophy, UserRound } from "lucide-react";
import type { AuthenticatedUser } from "@/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/profile/settings", label: "Profile" },
];

function isActivePath(currentPath: string, href: string) {
  if (href === "/") {
    return currentPath === href;
  }

  return currentPath === href || currentPath.startsWith(`${href}/`);
}

function getInitials(user: AuthenticatedUser | null) {
  const source = user?.name ?? user?.email ?? "Quiz";
  return source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface SiteShellProps {
  children: React.ReactNode;
  currentPath: string;
  user: AuthenticatedUser | null;
}

export function SiteShell({ children, currentPath, user }: SiteShellProps) {
  return (
    <div className="app-shell pb-20">
      <header className="sticky top-4 z-30 px-4 pt-4">
        <div className="frame-panel mx-auto flex w-[min(1200px,calc(100%-2rem))] flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link href="/" className="flex items-center gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-primary text-primary-foreground shadow-[0_16px_28px_oklch(0.08_0.01_255/0.3)]">
              <BrainCircuit className="h-5 w-5" />
            </span>
            <span>
              <strong className="block font-heading text-xl tracking-[-0.04em] text-white">
                QuizSpin
              </strong>
              <span className="block text-sm text-muted-foreground">
                App Router front end, Hono still owns the game engine.
              </span>
            </span>
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <nav className="flex flex-wrap gap-2">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    isActivePath(currentPath, item.href)
                      ? "bg-white/12 text-white"
                      : "text-muted-foreground hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {user ? (
              <Link
                href="/profile/settings"
                className="inline-flex items-center gap-3 rounded-full border border-white/8 bg-black/15 px-3.5 py-2.5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 font-semibold text-accent">
                  {getInitials(user)}
                </span>
                <span className="min-w-0">
                  <strong className="block truncate text-sm text-white">
                    {user.name ?? user.email ?? "Signed in"}
                  </strong>
                  <span className="block truncate text-xs text-muted-foreground">
                    Active player profile
                  </span>
                </span>
              </Link>
            ) : (
              <Button asChild variant="secondary" size="sm">
                <Link href="/sign-in">Claim a name</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-[min(1200px,calc(100%-2rem))] px-4 pt-8 sm:px-0 lg:pt-10">
        {children}
      </main>

      <footer className="mx-auto mt-12 flex w-[min(1200px,calc(100%-2rem))] flex-col gap-4 rounded-[1.75rem] border border-white/6 bg-black/10 px-6 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-secondary" />
          <span>Designed like a quiz floor, not a settings dashboard.</span>
        </div>
        <div className="flex items-center gap-2">
          <UserRound className="h-4 w-4 text-primary" />
          <span>
            Guest play stays first. Identity only steps in when it matters.
          </span>
        </div>
      </footer>
    </div>
  );
}
