import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { SettingsClient } from "@/components/settings/SettingsClient";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseAmounts } from "@/lib/utils";

export const metadata = { title: "Settings" };

export default async function DashboardSettingsPage() {
  const session = await requireAuth();
  const user = await db.user.findUniqueOrThrow({ where: { id: session.id }, include: { profile: true } });
  const p = user.profile;

  return (
    <>
      <DashboardHeader title="Settings" />
      <SettingsClient
        email={user.email}
        emailVerified={session.emailVerified}
        tips={{
          currency: p?.currency === "USD" ? "USD" : "ETB",
          thankYou: p?.customTipMessage ?? "",
          amounts: parseAmounts(p?.suggestedAmounts).join(", "),
          allowAnonymous: p?.allowAnonymous ?? true,
          showSupporterWall: p?.showSupporterWall ?? true,
        }}
        payout={{
          method: p?.payoutMethod ?? "",
          accountName: p?.payoutAccountName ?? "",
          accountNumber: p?.payoutAccountNumber ?? "",
        }}
        notifications={{ notifyTips: user.notifyTips, notifyGoals: user.notifyGoals }}
      />
    </>
  );
}
