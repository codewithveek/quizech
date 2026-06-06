import { getServerSession } from "@/lib/api/auth";
import { getFrontendFlags } from "@/lib/frontend-flags";
import { getProfileStats } from "@/lib/api/profile";
import { ProfileSettingsSurface } from "@/components/profile/profile-settings-surface";

export default async function ProfilePage() {
  const [session, flags] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
  ]);

  const stats = session?.user
    ? await getProfileStats(session.user.id)
    : {
        totalQuizzes: 0,
        winStreak: 0,
        highScore: 0,
        highScoreScore: 0,
        highScoreMode: null,
        recent: [],
      };

  return (
    <ProfileSettingsSurface
      authConfigured={flags.authConfigured}
      currentPath="/profile"
      stats={stats}
      user={session?.user ?? null}
    />
  );
}
