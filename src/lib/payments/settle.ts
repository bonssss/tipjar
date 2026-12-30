import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { getAppUrl } from "@/lib/env";
import { formatCurrency } from "@/lib/utils";
import { getProviderFor } from "./provider";
import type { GatewayResult, PaymentStatus } from "./types";

const cents = (n: number) => Math.round(n * 100);

/**
 * Checks the gateway's figures against the tip and works out who paid the fee.
 * Chapa either adds its fee on top (a 100 ETB tip is charged as 102.50) or takes
 * it out of the tip. Returns null when the payment doesn't match the tip.
 */
export function reconcile(
  result: GatewayResult,
  expected: { amount: number; currency: string }
): { creatorFee: number } | null {
  if (result.amount === undefined || result.currency?.toUpperCase() !== expected.currency.toUpperCase()) return null;
  const fee = result.fee ?? 0;
  if (fee < 0) return null;
  if (cents(result.amount) === cents(expected.amount)) return { creatorFee: fee };
  if (cents(result.amount) - cents(fee) === cents(expected.amount)) return { creatorFee: 0 };
  return null;
}

/**
 * Applies a gateway result once. The conditional update is the lock: when the
 * webhook, the return page and the dashboard all report the same payment, only
 * one of them changes a row, so goals and emails can't be counted twice.
 */
export async function settlePayment(paymentId: string, result: GatewayResult): Promise<boolean> {
  if (result.status === "PENDING") return false;

  const settled = await db.$transaction(async (tx) => {
    const { count } = await tx.payment.updateMany({
      where: {
        id: paymentId,
        // A failed attempt can still be paid afterwards on the same checkout
        status: { in: result.status === "COMPLETED" ? ["PENDING", "FAILED"] : ["PENDING"] },
      },
      data: {
        status: result.status,
        providerReference: result.providerReference,
        feeAmount: result.fee,
        ...(result.paymentMethod ? { paymentMethod: result.paymentMethod } : {}),
        ...(result.status === "COMPLETED" ? { paidAt: new Date() } : {}),
      },
    });
    if (count === 0) return null;

    const payment = await tx.payment.findUniqueOrThrow({ where: { id: paymentId } });
    const tip = await tx.tip.update({
      where: { id: payment.tipId },
      data: { status: result.status },
      include: { recipient: true },
    });

    let goal = null;
    if (result.status === "COMPLETED" && tip.goalId) {
      goal = await tx.goal.update({
        where: { id: tip.goalId },
        data: { currentAmount: { increment: payment.amount } },
      });
      if (goal.status === "ACTIVE" && goal.currentAmount.gte(goal.targetAmount)) {
        await tx.goal.update({ where: { id: goal.id }, data: { status: "COMPLETED" } });
      }
    }
    return { tip, goal, amount: Number(payment.amount) };
  });

  if (settled && result.status === "COMPLETED") await notifyCreator(settled);
  return settled !== null;
}

async function notifyCreator({
  tip,
  goal,
  amount,
}: {
  tip: {
    supporterName: string | null;
    isAnonymous: boolean;
    message: string | null;
    currency: string;
    recipient: { email: string; notifyTips: boolean; notifyGoals: boolean };
  };
  goal: { title: string; currentAmount: unknown; targetAmount: unknown } | null;
  amount: number;
}) {
  const { email, notifyTips, notifyGoals } = tip.recipient;
  const money = formatCurrency(amount, tip.currency);

  if (notifyTips) {
    const from = tip.isAnonymous ? "Someone" : tip.supporterName || "A supporter";
    await sendEmail({
      to: email,
      subject: `${from} tipped you ${money}`,
      text: `${from} tipped you ${money}.${tip.message ? `\n\n"${tip.message}"` : ""}\n\n${getAppUrl()}/dashboard/tips`,
    });
  }

  if (goal && notifyGoals) {
    const target = Number(goal.targetAmount);
    const after = Number(goal.currentAmount);
    const crossed = [1, 0.5].find((m) => after - amount < target * m && after >= target * m);
    if (crossed) {
      await sendEmail({
        to: email,
        subject: crossed === 1 ? `Goal reached: ${goal.title}` : `Halfway there: ${goal.title}`,
        text: `${goal.title} is at ${formatCurrency(after, tip.currency)} of ${formatCurrency(target, tip.currency)}.\n\n${getAppUrl()}/dashboard/goals`,
      });
    }
  }
}

/**
 * Asks the gateway about a payment and records the answer. The only input is
 * the reference, so it is safe to call from public pages and webhooks.
 */
export async function verifyByReference(
  transactionReference: string
): Promise<{ status: PaymentStatus; changed: boolean } | null> {
  const payment = await db.payment.findUnique({ where: { transactionReference } });
  if (!payment) return null;

  const current = payment.status as PaymentStatus;
  if (current === "COMPLETED" || current === "REFUNDED") return { status: current, changed: false };

  try {
    const result = await getProviderFor(payment.provider).fetchStatus(transactionReference);
    const expected = { amount: Number(payment.amount), currency: payment.currency };
    const match = reconcile(result, expected);
    if (result.status === "COMPLETED" && !match) {
      console.error(
        `Payment ${transactionReference} needs review: expected ${expected.amount} ${expected.currency}, gateway reported ${result.amount} ${result.currency} with a fee of ${result.fee}`
      );
      return { status: current, changed: false };
    }
    const changed = await settlePayment(payment.id, { ...result, fee: match?.creatorFee });
    const fresh = await db.payment.findUniqueOrThrow({ where: { id: payment.id } });
    return { status: fresh.status as PaymentStatus, changed };
  } catch (err) {
    console.warn(`Could not verify ${transactionReference}:`, err instanceof Error ? err.message : err);
    return { status: current, changed: false };
  }
}

/** Records a refund already made in the Chapa dashboard and takes it back out of the goal. */
export async function markRefunded(paymentId: string): Promise<boolean> {
  return db.$transaction(async (tx) => {
    const { count } = await tx.payment.updateMany({
      where: { id: paymentId, status: "COMPLETED" },
      data: { status: "REFUNDED" },
    });
    if (count === 0) return false;
    const payment = await tx.payment.findUniqueOrThrow({ where: { id: paymentId } });
    const tip = await tx.tip.update({ where: { id: payment.tipId }, data: { status: "REFUNDED" } });
    if (tip.goalId) {
      await tx.goal.update({
        where: { id: tip.goalId },
        data: { currentAmount: { decrement: payment.amount } },
      });
    }
    return true;
  });
}
