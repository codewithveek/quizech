import { SiteShell } from "@/components/layout/site-shell";
import { QuizLaunchpad } from "@/components/quiz/quiz-launchpad";
import { Badge } from "@/components/ui/badge";
import { getServerSession } from "@/lib/api/auth";

export default async function QuizPage() {
  const session = await getServerSession();

  return (
    <SiteShell currentPath="/quiz" user={session?.user ?? null}>
      <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="frame-panel px-6 py-8 sm:px-8">
          <Badge variant="outline">Quiz session</Badge>
          <h1 className="display-copy mt-5 max-w-4xl text-4xl sm:text-5xl">
            Start a session and play through to completion.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Configure mode and category, answer each question, use one lifeline,
            and finish with a final score summary.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.2rem] border border-white/8 bg-black/15 px-4 py-4">
              <div className="section-kicker">Modes</div>
              <strong className="mt-2 block text-white">
                Category, Speed, Alphabet, Random
              </strong>
            </div>
            <div className="rounded-[1.2rem] border border-white/8 bg-black/15 px-4 py-4">
              <div className="section-kicker">Support</div>
              <strong className="mt-2 block text-white">One lifeline</strong>
            </div>
            <div className="rounded-[1.2rem] border border-white/8 bg-black/15 px-4 py-4">
              <div className="section-kicker">Result</div>
              <strong className="mt-2 block text-white">Score + rank</strong>
            </div>
          </div>
        </div>

        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Session panel</div>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Use the launchpad below to run the complete quiz flow.
          </p>
        </div>
      </section>

      <section className="mt-8">
        <QuizLaunchpad isSignedIn={Boolean(session)} />
      </section>
    </SiteShell>
  );
}
