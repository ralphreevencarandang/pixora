import { connection } from "next/server";
import { HeaderProfileMenu } from "@/components/header-profile-menu";
import { auth } from "@/lib/auth/server";
import { getProfileForUser } from "@/lib/profile";
import { getDisplayName, getInitials } from "@/lib/profile-display";

export async function HeaderProfile() {
  await connection();
  const { data: session } = await auth.getSession();
  if (!session?.user) return null;

  let fullName = session.user.name?.trim() ?? "";
  let email = session.user.email ?? "";
  let avatarUrl: string | null = null;

  try {
    const profile = await getProfileForUser(session.user);
    fullName = profile.fullName;
    email = profile.email;
    avatarUrl = profile.avatarUrl;
  } catch (error) {
    console.error("Could not load profile menu details.", error);
  }

  return (
    <HeaderProfileMenu
      displayName={getDisplayName(fullName, email)}
      email={email}
      initials={getInitials(fullName, email)}
      avatarUrl={avatarUrl}
    />
  );
}
