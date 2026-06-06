import { getServerSession } from "@/lib/api/auth";
import { getFrontendFlags } from "@/lib/frontend-flags";
import { ProfileSettingsPageSurface } from "@/components/profile/profile-settings-page";

export default async function ProfileSettingsPage() {
  const [session, flags] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
  ]);

  return (
    <ProfileSettingsPageSurface
      authConfigured={flags.authConfigured}
      currentPath="/profile/settings"
      user={session?.user ?? null}
    />
  );
}
