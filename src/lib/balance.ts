import type { Prisma } from "@prisma/client";
import { db } from "./db";

/** Completed tips, minus fees the gateway reported, minus payouts sent or waiting. */
export async function getBalance(
  userId: string,
  currency: string,
  client: Prisma.TransactionClient = db
) {
  const [tips, fees, payouts] = await Promise.all([
    client.tip.aggregate({
      where: { recipientId: userId, status: "COMPLETED", currency },
      _sum: { amount: true },
      _count: true,
    }),
    client.payment.aggregate({
      where: { status: "COMPLETED", currency, tip: { recipientId: userId } },
      _sum: { feeAmount: true },
    }),
    client.payout.aggregate({
      where: { userId, currency, status: { in: ["REQUESTED", "PAID"] } },
      _sum: { amount: true },
    }),
  ]);

  const received = Number(tips._sum.amount ?? 0);
  const fee = Number(fees._sum.feeAmount ?? 0);
  const paidOut = Number(payouts._sum.amount ?? 0);
  return {
    received,
    fees: fee,
    paidOut,
    tipCount: tips._count,
    available: Math.round((received - fee - paidOut) * 100) / 100,
  };
}
