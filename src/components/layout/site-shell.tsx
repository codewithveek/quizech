import Link from "next/link";
import { BrainCircuit, House, Play, Trophy, UserRound } from "lucide-react";
import type { AuthenticatedUser } from "@/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Home", icon: House },
  { href: "/quiz", label: "Play", icon: Play },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/profile/settings", label: "Profile", icon: UserRound },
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
    <div className="app-shell pb-28 lg:pb-24">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex w-[min(1200px,calc(100%-2rem))] items-center justify-between px-4 py-3.5 sm:px-0">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[0.875rem] bg-primary text-primary-foreground shadow-[0_6px_20px_oklch(0.62_0.185_36/0.35)]">
              <BrainCircuit className="h-5 w-5" />
            </span>
            <strong className="font-heading text-xl tracking-[-0.04em] text-foreground">
              QuizSpin
            </strong>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActivePath(currentPath, item.href)
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {user ? (
            <Link
              href="/profile/settings"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-2 transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                {getInitials(user)}
              </span>
              <span className="hidden max-w-25 truncate text-sm font-medium text-foreground sm:block">
                {user.name ?? user.email ?? "Player"}
              </span>
            </Link>
          ) : (
            <Button asChild size="sm">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          )}
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-3 pb-[calc(0.7rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid w-[min(720px,100%)] grid-cols-4 gap-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 rounded-[1.35rem] px-2 text-[0.7rem] font-semibold tracking-[0.04em] transition-colors",
                  isActivePath(currentPath, item.href)
                    ? "bg-primary text-primary-foreground shadow-[0_10px_28px_oklch(0.62_0.185_36/0.28)]"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <main className="mx-auto w-[min(1200px,calc(100%-2rem))] px-4 pt-8 sm:px-0 lg:pt-10">
        {children}
      </main>
    </div>
  );
}
