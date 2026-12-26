"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { getBalance } from "@/lib/balance";
import { sendEmail } from "@/lib/email";
import { markRefunded } from "@/lib/payments/settle";
import { formatCurrency } from "@/lib/utils";
import { PayoutAccountSchema } from "@/lib/validations/profile";

type Result = { success: boolean; error?: string; message?: string };

export async function savePayoutAccountAction(data: unknown): Promise<Result> {
  const session = await requireAuth();
  const validated = PayoutAccountSchema.safeParse(data);
  if (!validated.success) return { success: false, error: validated.error.issues[0].message };
  const { method, accountName, accountNumber } = validated.data;

  await db.profile.update({
    where: { userId: session.id },
    data: { payoutMethod: method, payoutAccountName: accountName, payoutAccountNumber: accountNumber },
  });
  revalidatePath("/dashboard", "layout");
  return { success: true, message: "Payout account saved." };
}

/** Requests the whole available balance. The amount is worked out here, not in the browser. */
export async function requestPayoutAction(): Promise<Result> {
  const session = await requireAuth();
  if (!session.emailVerified) {
    return { success: false, error: "Confirm your email in Settings before requesting a payout." };
  }

  const result = await db.$transaction(async (tx) => {
    // One request at a time per creator, so two clicks can't pay out twice
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${session.id}))`;

    const profile = await tx.profile.findUniqueOrThrow({ where: { userId: session.id } });
    if (!profile.payoutMethod || !profile.payoutAccountName || !profile.payoutAccountNumber) {
      return { success: false, error: "Add a payout account in Settings first." };
    }
    const { available } = await getBalance(session.id, profile.currency, tx);
    if (available < 1) return { success: false, error: "There's nothing to pay out yet." };

    await tx.payout.create({
      data: {
        userId: session.id,
        amount: available,
        currency: profile.currency,
        method: profile.payoutMethod,
        accountName: profile.payoutAccountName,
        accountNumber: profile.payoutAccountNumber,
      },
    });
    return {
      success: true,
      message: `Payout of ${formatCurrency(available, profile.currency)} requested.`,
    };
  });

  if (result.success) revalidatePath("/dashboard", "layout");
  return result;
}

export async function processPayoutAction(id: string, outcome: "PAID" | "REJECTED", note?: string): Promise<Result> {
  await requireAdmin();
  if (outcome !== "PAID" && outcome !== "REJECTED") return { success: false, error: "Unknown outcome" };

  const { count } = await db.payout.updateMany({
    where: { id: String(id), status: "REQUESTED" },
    data: { status: outcome, processedAt: new Date(), note: note?.trim().slice(0, 300) || null },
  });
  if (count === 0) return { success: false, error: "This payout was already handled." };

  const payout = await db.payout.findUniqueOrThrow({ where: { id }, include: { user: true } });
  const money = formatCurrency(Number(payout.amount), payout.currency);
  await sendEmail({
    to: payout.user.email,
    subject: outcome === "PAID" ? `Your payout of ${money} was sent` : `Your payout of ${money} was not sent`,
    text:
      outcome === "PAID"
        ? `We sent ${money} to your ${payout.method} account.${payout.note ? `\n\n${payout.note}` : ""}`
        : `We couldn't send ${money}, so it's back in your balance.${payout.note ? `\n\n${payout.note}` : ""}`,
  });
  revalidatePath("/admin");
  return { success: true, message: outcome === "PAID" ? "Marked as paid." : "Payout rejected." };
}

export async function refundTipAction(paymentId: string): Promise<Result> {
  await requireAdmin();
  const done = await markRefunded(String(paymentId));
  revalidatePath("/admin");
  return done
    ? { success: true, message: "Marked as refunded." }
    : { success: false, error: "Only completed tips can be refunded." };
}
