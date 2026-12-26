import Link from "next/link";
import { PayoutActions, RefundButton } from "@/components/admin/AdminActions";
import { TiplyLogo } from "@/components/shared/tiply-logo";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  await requireAdmin();
  const { ref } = await searchParams;
  const reference = typeof ref === "string" ? ref.trim() : "";

  const [payouts, payment] = await Promise.all([
    db.payout.findMany({
      where: { status: "REQUESTED" },
      include: { user: { include: { profile: true } } },
      orderBy: { createdAt: "asc" },
      take: 100,
    }),
    reference
      ? db.payment.findFirst({
          where: { OR: [{ transactionReference: reference }, { providerReference: reference }] },
          include: { tip: { include: { recipient: true } } },
        })
      : null,
  ]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <Link href="/dashboard" aria-label="Back to dashboard">
        <TiplyLogo />
      </Link>
      <h1 className="mt-10 text-4xl font-extrabold">Payouts to send</h1>
      <p className="mt-2 text-muted-foreground">Send the money first, then mark it here. The creator gets an email.</p>
      {payouts.length === 0 && <p className="panel mt-6 p-6">Nothing waiting.</p>}
      <ul className="mt-6 space-y-4">
        {payouts.map((p) => (
          <li key={p.id} className="panel flex flex-wrap items-center justify-between gap-5 p-5">
            <div>
              <p className="font-display text-2xl font-bold">{formatCurrency(Number(p.amount), p.currency)}</p>
              <p>
                {p.method}, {p.accountName}, <span className="font-semibold">{p.accountNumber}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                @{p.user.profile?.username}, {p.user.email}, requested {formatDateTime(p.createdAt)}
              </p>
            </div>
            <PayoutActions id={p.id} />
          </li>
        ))}
      </ul>

      <h2 className="mt-14 text-3xl font-extrabold">Refund a tip</h2>
      <p className="mt-2 text-muted-foreground">
        Refund it in the Chapa dashboard first. This takes it out of the creator&apos;s balance and goal.
      </p>
      <form className="mt-5 flex max-w-lg gap-3">
        <input
          name="ref"
          defaultValue={reference}
          required
          aria-label="Tiply or Chapa reference"
          placeholder="Tiply or Chapa reference"
          className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-3.5"
        />
        <button className="h-11 cursor-pointer rounded-xl border border-input bg-card px-5 font-semibold hover:bg-muted">
          Find
        </button>
      </form>
      {reference && !payment && <p className="mt-4">No payment has that reference.</p>}
      {payment && (
        <div className="panel mt-5 flex flex-wrap items-center justify-between gap-5 p-5">
          <p>
            <strong>{formatCurrency(Number(payment.amount), payment.currency)}</strong> from {payment.tip.supporterName} to{" "}
            {payment.tip.recipient.name}, {payment.status.toLowerCase()}
          </p>
          {payment.status === "COMPLETED" && <RefundButton paymentId={payment.id} />}
        </div>
      )}
    </main>
  );
}
