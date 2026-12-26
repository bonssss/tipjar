import { notFound } from "next/navigation";
import { MockCheckout } from "@/components/tip/MockCheckout";
import { db } from "@/lib/db";
import { isMockPaymentsEnabled } from "@/lib/env";
import { formatCurrency } from "@/lib/utils";

export const metadata = { title: "Test checkout", robots: { index: false } };

/** Stands in for Chapa's page during development. Doesn't exist in production. */
export default async function MockCheckoutPage({ params }: { params: Promise<{ reference: string }> }) {
  if (!isMockPaymentsEnabled()) notFound();
  const { reference } = await params;
  const payment = await db.payment.findUnique({ where: { transactionReference: reference } });
  if (!payment || payment.provider !== "MOCK_PAY") notFound();
  return <MockCheckout reference={reference} amount={formatCurrency(Number(payment.amount), payment.currency)} />;
}
