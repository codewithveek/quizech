import { SiteShell } from "@/components/layout/site-shell";
import { QuizLaunchpad } from "@/components/quiz/quiz-launchpad";
import { getServerSession } from "@/lib/api/auth";

export default async function QuizPage() {
  const session = await getServerSession();

  return (
    <SiteShell currentPath="/quiz" user={session?.user ?? null} hideNavigation>
      <QuizLaunchpad />
    </SiteShell>
  );
}
