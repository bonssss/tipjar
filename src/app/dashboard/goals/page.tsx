import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { GoalsManagerClient } from "@/components/goals/GoalsManagerClient";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Goals" };

export default async function DashboardGoalsPage() {
  const session = await requireAuth();
  const [profile, goals] = await Promise.all([
    db.profile.findUniqueOrThrow({ where: { userId: session.id } }),
    db.goal.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <>
      <DashboardHeader title="Goals" />
      <GoalsManagerClient
        currency={profile.currency}
        goals={goals.map((g) => ({
          id: g.id,
          title: g.title,
          description: g.description,
          target: Number(g.targetAmount),
          current: Number(g.currentAmount),
          currency: g.currency,
          deadline: g.deadline?.toISOString() ?? null,
          status: g.status,
        }))}
      />
    </>
  );
}
