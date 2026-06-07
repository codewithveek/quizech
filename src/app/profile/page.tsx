import { getServerSession } from "@/lib/api/auth";
import { getFrontendFlags } from "@/lib/frontend-flags";
import { emptyProfileStats, getProfileStats } from "@/lib/api/profile";
import { ProfileSettingsSurface } from "@/components/profile/profile-settings-surface";

export default async function ProfilePage() {
  const [session, flags] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
  ]);

  const stats = session?.user
    ? await getProfileStats(session.user.id)
    : emptyProfileStats();

  return (
    <ProfileSettingsSurface
      authConfigured={flags.authConfigured}
      currentPath="/profile"
      stats={stats}
      user={session?.user ?? null}
    />
  );
}
