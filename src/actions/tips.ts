"use server";

import { refresh, revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requireAuth } from "@/lib/auth";
import { isMockPaymentsEnabled } from "@/lib/env";
import { getActiveProvider } from "@/lib/payments/provider";
import { createReference } from "@/lib/payments/reference";
import { settlePayment, verifyByReference } from "@/lib/payments/settle";
import { allowRequest, getClientIp, TOO_MANY } from "@/lib/rate-limit";
import { CreateTipSchema, ReferenceSchema } from "@/lib/validations/tip";

type CreateTipResult = { success: true; checkoutUrl: string } | { success: false; error: string };

export async function createTipAction(data: unknown): Promise<CreateTipResult> {
  const validated = CreateTipSchema.safeParse(data);
  if (!validated.success) return { success: false, error: validated.error.issues[0].message };
  const input = validated.data;

  try {
    if (!(await allowRequest(`tip:${await getClientIp()}`, 20, 600))) {
      return { success: false, error: TOO_MANY };
    }

    const creator = await db.profile.findUnique({ where: { username: input.recipientUsername } });
    if (!creator) return { success: false, error: "This creator's page no longer exists." };

    const session = await getSession();
    const isAnonymous = input.isAnonymous && creator.allowAnonymous;
    const isSelf = session?.id === creator.userId;
    const sender = session && !isSelf ? session : null;

    const goal = input.goalId
      ? await db.goal.findFirst({
          where: {
            id: input.goalId,
            userId: creator.userId,
            status: "ACTIVE",
            currency: creator.currency,
          },
        })
      : null;

    const supporterName = isAnonymous ? "Anonymous" : input.supporterName || sender?.name || "Supporter";
    const supporterEmail = isAnonymous ? null : input.supporterEmail || sender?.email || null;
    const provider = getActiveProvider();
    const transactionReference = createReference();

    const tip = await db.tip.create({
      data: {
        recipientId: creator.userId,
        senderId: isAnonymous ? null : sender?.id,
        supporterName,
        supporterEmail,
        amount: input.amount,
        currency: creator.currency,
        message: input.message || null,
        isAnonymous,
        goalId: goal?.id,
        payment: {
          create: {
            provider: provider.name,
            transactionReference,
            amount: input.amount,
            currency: creator.currency,
            paymentMethod: provider.name === "CHAPA" ? "Chapa" : "Test payment",
          },
        },
      },
      include: { payment: true },
    });

    const checkout = await provider.createCheckout({
      transactionReference,
      amount: input.amount,
      currency: creator.currency,
      creatorName: creator.displayName,
      supporterName: isAnonymous ? null : supporterName,
      supporterEmail,
    });

    if (!checkout.ok) {
      await settlePayment(tip.payment!.id, { status: "FAILED" });
      return { success: false, error: checkout.message };
    }
    return { success: true, checkoutUrl: checkout.checkoutUrl };
  } catch (err) {
    console.error("Create tip error:", err);
    return { success: false, error: "We couldn't start the payment. Try again." };
  }
}

/** Test checkout only. Refuses real payments, and refuses everything in production. */
export async function simulatePaymentAction(reference: unknown, succeed: boolean) {
  const ref = ReferenceSchema.safeParse(reference);
  if (!isMockPaymentsEnabled() || !ref.success) return { success: false };

  const payment = await db.payment.findUnique({ where: { transactionReference: ref.data } });
  if (!payment || payment.provider !== "MOCK_PAY") return { success: false };

  await settlePayment(payment.id, {
    status: succeed === true ? "COMPLETED" : "FAILED",
    amount: Number(payment.amount),
    currency: payment.currency,
  });
  return { success: true };
}

/** Asks Chapa about the signed-in creator's recent unfinished payments. */
export async function syncPendingTransactionsAction(): Promise<{ checked: number; updated: number }> {
  const session = await requireAuth();
  if (!(await allowRequest(`sync:${session.id}`, 20, 60))) return { checked: 0, updated: 0 };

  const pending = await db.payment.findMany({
    where: {
      status: "PENDING",
      provider: "CHAPA",
      tip: { recipientId: session.id },
      // Chapa checkouts expire after a day
      createdAt: { gt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    },
    select: { transactionReference: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const results = await Promise.all(pending.map((p) => verifyByReference(p.transactionReference)));
  const updated = results.filter((r) => r?.changed).length;
  if (updated > 0) {
    if (session.username) revalidatePath(`/tip/${session.username}`);
    refresh();
  }
  return { checked: pending.length, updated };
}
