import { getServerSession } from "@/lib/api/auth";
import { getFrontendFlags } from "@/lib/frontend-flags";
import { ProfileSettingsSurface } from "@/components/profile/profile-settings-surface";

export default async function ProfileSettingsPage() {
  const [session, flags] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
  ]);

  return (
    <ProfileSettingsSurface
      authConfigured={flags.authConfigured}
      currentPath="/profile/settings"
      user={session?.user ?? null}
    />
  );
}
