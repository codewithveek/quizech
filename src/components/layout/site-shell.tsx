import Link from "next/link";
import type { ReactNode } from "react";
import { House, Play, Trophy, UserRound } from "lucide-react";
import type { AuthenticatedUser } from "@/types";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Home", icon: House, match: "/" },
  { href: "/quiz", label: "Play", icon: Play, match: "/quiz" },
  {
    href: "/leaderboard",
    label: "Ranking",
    icon: Trophy,
    match: "/leaderboard",
  },
  { href: "/profile", label: "Profile", icon: UserRound, match: "/profile" },
];

function isActive(currentPath: string, target: string) {
  if (target === "/") {
    return currentPath === "/";
  }
  return currentPath === target || currentPath.startsWith(`${target}/`);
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
  children: ReactNode;
  currentPath: string;
  user: AuthenticatedUser | null;
}

function NavigationLink({
  item,
  currentPath,
  compact = false,
}: {
  item: (typeof navigation)[number];
  currentPath: string;
  compact?: boolean;
}) {
  const Icon = item.icon;
  const active = isActive(currentPath, item.match);

  return (
    <Link
      key={item.href}
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        compact
          ? "flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3 text-[0.78rem] font-semibold transition-colors"
          : "rounded-full px-4 py-2 text-sm font-medium transition-colors",
        active
          ? compact
            ? "bg-primary text-primary-foreground"
            : "bg-primary/10 font-semibold text-primary"
          : compact
          ? "text-white/75 hover:text-white"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {compact ? <Icon className="h-4 w-4" /> : item.label}
      {compact && <span className={active ? "" : "sr-only"}>{item.label}</span>}
    </Link>
  );
}

export function SiteShell({ children, currentPath, user }: SiteShellProps) {
  return (
    <div className="app-shell pb-32 lg:pb-16">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex w-[min(1200px,calc(100%-2rem))] items-center justify-between gap-4 px-4 py-3.5 sm:px-0">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5"
            aria-label="QuizSpin home"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-[0_6px_18px_oklch(0.62_0.185_36/0.32)]"
            >
              <span className="font-heading text-lg leading-none">Q</span>
            </span>
            <strong className="font-heading text-lg tracking-[-0.04em] text-foreground">
              QuizSpin
            </strong>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navigation.map((item) => (
              <NavigationLink
                key={item.href}
                item={item}
                currentPath={currentPath}
              />
            ))}
          </nav>

          {user ? (
            <Link
              href="/profile"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary/10 text-sm font-semibold text-primary transition-colors hover:border-primary/40"
              aria-label={`Open profile for ${
                user.name ?? user.email ?? "player"
              }`}
            >
              {getInitials(user)}
            </Link>
          ) : (
            <Link
              href="/sign-in"
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_6px_18px_oklch(0.62_0.185_36/0.28)] transition-colors hover:bg-primary/90"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-4 z-40 px-4 lg:hidden"
      >
        <div className="nav-pill mx-auto grid w-[min(420px,100%)] grid-cols-4 rounded-full p-2">
          {navigation.map((item) => (
            <NavigationLink
              key={item.href}
              item={item}
              currentPath={currentPath}
              compact
            />
          ))}
        </div>
      </nav>

      <main className="mx-auto pt-6 sm:px-0 lg:pt-10">{children}</main>
    </div>
  );
}
