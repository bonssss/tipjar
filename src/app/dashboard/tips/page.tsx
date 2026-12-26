import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { TipsHistoryClient } from "@/components/dashboard/TipsHistoryClient";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Tips" };

const LIMIT = 1000;

export default async function DashboardTipsPage() {
  const session = await requireAuth();
  const tips = await db.tip.findMany({
    where: { recipientId: session.id },
    orderBy: { createdAt: "desc" },
    include: { payment: true },
    take: LIMIT,
  });

  return (
    <>
      <DashboardHeader title="Tips" />
      <TipsHistoryClient
        truncated={tips.length === LIMIT}
        tips={tips.map((t) => ({
          id: t.id,
          reference: t.payment?.transactionReference ?? "",
          name: t.isAnonymous ? "Anonymous" : t.supporterName || "Supporter",
          email: t.isAnonymous ? null : t.supporterEmail,
          amount: Number(t.amount),
          currency: t.currency,
          message: t.message,
          status: t.status,
          method: t.payment?.paymentMethod ?? null,
          createdAt: t.createdAt.toISOString(),
        }))}
      />
    </>
  );
}
