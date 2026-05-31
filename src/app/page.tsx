import Link from "next/link";
import {
  CATEGORY_OPTIONS,
  GAME_MODE_LABELS,
  SESSION_BATCH_SIZE,
} from "@/config/game";
import { SiteShell } from "@/components/layout/site-shell";
import { QuizLaunchpad } from "@/components/quiz/quiz-launchpad";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/api/auth";
import { getFrontendFlags } from "@/lib/frontend-flags";

const modeNarratives = {
  category: "Lock into one subject and let the pace sharpen around it.",
  alphabet:
    "Every option shares a starting letter, so recall does the hard work.",
  speed: "The clock gets mean and every hesitation costs the run.",
  random: "The room shifts under you, which means composure becomes skill.",
} as const;

export default async function HomePage() {
  const [session, flags] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
  ]);

  const featuredCategories = CATEGORY_OPTIONS.slice(0, 4);
  const modeEntries = Object.entries(GAME_MODE_LABELS);
  const signalItems = [
    {
      label: "Preloaded rounds",
      value: `${SESSION_BATCH_SIZE} prompts`,
      detail:
        "The next question is already waiting before the spinner settles.",
    },
    {
      label: "Mode spread",
      value: `${modeEntries.length} formats`,
      detail: "Category, speed, alphabet chaos, and a no-comfort random mix.",
    },
    {
      label: "Identity layer",
      value: session ? "Signed-in run" : "Guest-first entry",
      detail: session
        ? "A strong finish can travel straight to the leaderboard."
        : "Play immediately, then decide whether the score deserves a name.",
    },
  ];

  const platformSignals = [
    {
      label: "Auth",
      ready: flags.authConfigured,
      detail: flags.authConfigured
        ? "Google sign-in is ready to claim standout runs."
        : "Guest play stays open while identity remains offline.",
    },
    {
      label: "Database",
      ready: flags.databaseConfigured,
      detail: flags.databaseConfigured
        ? "Leaderboard persistence is available."
        : "Scores stay transient until storage is connected.",
    },
    {
      label: "Redis",
      ready: flags.redisConfigured,
      detail: flags.redisConfigured
        ? "Session state is backed by cache."
        : "Live rounds need cache wiring before they can persist safely.",
    },
    {
      label: "AI",
      ready: flags.aiConfigured,
      detail: flags.aiConfigured
        ? "Question generation providers are configured."
        : "Round generation still needs an AI provider key.",
    },
  ];

  return (
    <SiteShell currentPath="/" user={session?.user ?? null}>
      <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="frame-panel relative overflow-hidden px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,oklch(0.52_0.1_53/0.16),transparent_28%),radial-gradient(circle_at_bottom_left,oklch(0.46_0.1_214/0.24),transparent_32%)]" />
          <div className="relative z-10 space-y-6">
            <Badge variant="outline" className="bg-white/5 text-white">
              QuizSpin live arena
            </Badge>
            <div className="space-y-4">
              <p className="display-copy max-w-4xl text-4xl sm:text-5xl lg:text-6xl">
                Public-pressure trivia for people who want the next question
                now.
              </p>
              <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                The new front door behaves like a real game lobby: quicker
                choices, sharper stakes, and one obvious place to start the run.
                No product brochure energy, no cold dashboard framing.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {signalItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-3xl border border-white/8 bg-black/15 p-4"
                >
                  <div className="section-kicker">{item.label}</div>
                  <strong className="mt-3 block text-lg text-white">
                    {item.value}
                  </strong>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="#launchpad">Start a round</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/leaderboard">View rankings</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="frame-panel-muted px-5 py-6 sm:px-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="section-kicker">Hot lanes</div>
                <h2 className="mt-3 font-heading text-2xl leading-tight text-white">
                  A quiz floor with more rhythm than menu friction.
                </h2>
              </div>
              <Badge variant="secondary">Live build</Badge>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {featuredCategories.map((category) => (
                <span key={category.slug} className="status-chip">
                  {category.label}
                </span>
              ))}
            </div>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              The visual direction leans into the room the product belongs in:
              something closer to an after-hours quiz stage than a generic SaaS
              dashboard.
            </p>
          </div>

          <div className="frame-panel-muted px-5 py-6 sm:px-6">
            <div className="section-kicker">Build signals</div>
            <div className="mt-4 grid gap-3">
              {platformSignals.map((signal) => (
                <div
                  key={signal.label}
                  className="rounded-[1.35rem] border border-white/6 bg-black/15 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <strong className="text-sm font-semibold text-white">
                      {signal.label}
                    </strong>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        signal.ready
                          ? "bg-primary/20 text-primary"
                          : "bg-secondary/18 text-secondary"
                      }`}
                    >
                      {signal.ready ? "Ready" : "Pending"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {signal.detail}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.24em] text-muted-foreground">
              {flags.envFilesLoaded.length > 0
                ? `Env files loaded: ${flags.envFilesLoaded.join(", ")}`
                : "No .env file detected in the repo root."}
            </p>
          </div>
        </div>
      </section>

      <section
        id="launchpad"
        className="mt-10 grid gap-5 xl:grid-cols-[0.82fr_1.18fr]"
      >
        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Lobby notes</div>
          <h2 className="mt-3 font-heading text-3xl leading-tight text-white">
            Pick the pressure, let the next question cut in.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-8 text-muted-foreground">
            Good quiz UI explains the loop at a glance: choose the shape of the
            run, start immediately, and keep the score panel close enough that
            the page never steals your attention back.
          </p>
          <div className="mt-6 grid gap-3">
            {modeEntries.map(([mode, label], index) => (
              <div
                key={mode}
                className="rounded-[1.35rem] border border-white/6 bg-black/12 px-4 py-4"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-secondary/18 text-sm font-bold text-secondary">
                    0{index + 1}
                  </span>
                  <div>
                    <strong className="block text-white">{label}</strong>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {modeNarratives[mode as keyof typeof modeNarratives]}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <QuizLaunchpad isSignedIn={Boolean(session)} />
      </section>

      <section className="mt-10 grid gap-4 lg:grid-cols-4">
        {modeEntries.map(([mode, label]) => (
          <article key={mode} className="frame-panel-muted px-5 py-5">
            <div className="section-kicker">Mode focus</div>
            <h3 className="mt-3 font-heading text-2xl text-white">{label}</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {modeNarratives[mode as keyof typeof modeNarratives]}
            </p>
          </article>
        ))}
      </section>
    </SiteShell>
  );
}
