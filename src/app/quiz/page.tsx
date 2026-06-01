import { SiteShell } from "@/components/layout/site-shell";
import { QuizLaunchpad } from "@/components/quiz/quiz-launchpad";
import { Badge } from "@/components/ui/badge";
import { getServerSession } from "@/lib/api/auth";

export default async function QuizPage() {
  const session = await getServerSession();

  return (
    <SiteShell currentPath="/quiz" user={session?.user ?? null}>
      <div className="mb-8">
        <Badge>Quiz session</Badge>
        <h1 className="display-copy mt-4 text-4xl sm:text-5xl">
          Start a session and play.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
          Pick a mode and category, answer each question, use one lifeline, and
          finish with a final score.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {["4 modes available", "1 lifeline per run", "Score + rank on finish"].map(
            (item) => (
              <span
                key={item}
                className="inline-flex items-center rounded-full border border-border bg-muted px-4 py-2 text-sm font-medium text-muted-foreground"
              >
                {item}
              </span>
            )
          )}
        </div>
      </div>

      <QuizLaunchpad isSignedIn={Boolean(session)} />
    </SiteShell>
  );
}
