import { SiteShell } from "@/components/layout/site-shell";
import { getServerSession } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/fetcher";
import {
  emptyLeaderboardSnapshot,
  getLeaderboardSnapshot,
} from "@/lib/api/leaderboard";
import { LeaderboardSurface } from "@/components/leaderboard/leaderboard-surface";

export default async function LeaderboardPage() {
  const [session, snapshot] = await Promise.all([
    getServerSession(),
    getLeaderboardSnapshot().catch((error) => {
      if (error instanceof ApiRequestError && error.status === 503) {
        return emptyLeaderboardSnapshot();
      }
      throw error;
    }),
  ]);

  return (
    <SiteShell currentPath="/leaderboard" user={session?.user ?? null}>
      <LeaderboardSurface allTime={snapshot.allTime} daily={snapshot.daily} />
    </SiteShell>
  );
}
