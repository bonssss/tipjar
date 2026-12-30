import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProfileManagerClient } from "@/components/profile/ProfileManagerClient";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Profile" };

export default async function DashboardProfilePage() {
  const session = await requireAuth();
  const p = await db.profile.findUniqueOrThrow({
    where: { userId: session.id },
    include: { socialLinks: { orderBy: { createdAt: "asc" } } },
  });

  return (
    <>
      <DashboardHeader title="Profile" />
      <ProfileManagerClient
        profile={{
          displayName: p.displayName,
          username: p.username,
          avatarUrl: p.avatarUrl ?? "",
          bio: p.bio ?? "",
          location: p.location ?? "",
          website: p.website ?? "",
          github: p.github ?? "",
          linkedin: p.linkedin ?? "",
          twitter: p.twitter ?? "",
        }}
        links={p.socialLinks.map(({ id, url, label, platform }) => ({ id, url, label: label || platform }))}
      />
    </>
  );
}
