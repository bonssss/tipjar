import type { Metadata } from "next";
import { DashboardAutoSync } from "@/components/dashboard/DashboardAutoSync";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { rangeStart } from "@/lib/stats";

export const metadata: Metadata = { robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth();
  const pending = await db.payment.count({
    where: {
      status: "PENDING",
      provider: "CHAPA",
      createdAt: { gt: rangeStart(2) },
      tip: { recipientId: session.id },
    },
  });

  return (
    <div className="min-h-dvh md:flex">
      <DashboardSidebar username={session.username} isAdmin={session.isAdmin} />
      {pending > 0 && <DashboardAutoSync />}
      <main className="min-w-0 flex-1 pb-28 md:pb-16">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
