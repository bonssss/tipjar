import Link from "next/link";
import { AmountChart } from "@/components/dashboard/AmountChart";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { PayoutButton } from "@/components/dashboard/PayoutButton";
import { ShareLink } from "@/components/dashboard/ShareLink";
import { NoteStrip } from "@/components/shared/notes";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAuth } from "@/lib/auth";
import { getBalance } from "@/lib/balance";
import { db } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import { dailyBuckets, percentChange, rangeStart } from "@/lib/stats";
import { cn, formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

const RANGES = [7, 30, 90];

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const session = await requireAuth();
  const { range } = await searchParams;
  const days = RANGES.includes(Number(range)) ? Number(range) : 30;

  const profile = await db.profile.findUniqueOrThrow({ where: { userId: session.id } });
  const { currency } = profile;
  const [balance, periodTips, recent, goal, payouts] = await Promise.all([
    getBalance(session.id, currency),
    // Twice the range, so the previous period can be compared
    db.tip.findMany({
      where: { recipientId: session.id, status: "COMPLETED", currency, createdAt: { gte: rangeStart(days * 2) } },
      select: { amount: true, createdAt: true },
    }),
    db.tip.findMany({
      where: { recipientId: session.id, status: "COMPLETED" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.goal.findFirst({
      where: { userId: session.id, status: "ACTIVE", currency },
      orderBy: { createdAt: "desc" },
    }),
    db.payout.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" }, take: 3 }),
  ]);

  const tips = periodTips.map((t) => ({ amount: Number(t.amount), createdAt: t.createdAt }));
  const start = rangeStart(days);
  const sum = (list: typeof tips) => list.reduce((s, t) => s + t.amount, 0);
  const current = sum(tips.filter((t) => t.createdAt >= start));
  const change = percentChange(current, sum(tips.filter((t) => t.createdAt < start)));

  const canPayOut = balance.available >= 1;

  return (
    <>
      <DashboardHeader title={`Hi, ${session.name.split(" ")[0]}`}>
        {session.username && (
          <ShareLink
            url={`${getAppUrl()}/tip/${session.username}`}
            name={profile.displayName}
            username={session.username}
          />
        )}
      </DashboardHeader>

      <div className="grid items-start gap-5 px-4 pt-7 sm:px-8 xl:grid-cols-[23rem_1fr]">
        <div className="min-w-0 space-y-5">
        <section className="flex flex-col rounded-2xl bg-hot p-6 text-ink">
          <h2 className="font-sans text-base font-semibold tracking-normal">Your balance</h2>
          <p className="mt-2 font-display text-4xl leading-tight break-words">{formatCurrency(balance.available, currency)}</p>
          {goal && (
            <div className="mt-6">
              <p className="mb-2 flex justify-between gap-4 font-bold">
                <span className="truncate">{goal.title}</span>
                <span>{Math.floor((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100)}%</span>
              </p>
              <NoteStrip
                value={Number(goal.currentAmount)}
                max={Number(goal.targetAmount)}
                label={`Progress toward ${goal.title}`}
              />
            </div>
          )}
          <div className="mt-6">
            {!canPayOut ? (
              <p>Tips land here once Chapa confirms them.</p>
            ) : !session.emailVerified ? (
              <Link href="/dashboard/settings#emails" className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
                Confirm email to pay out
              </Link>
            ) : !profile.payoutAccountNumber ? (
              <Link href="/dashboard/settings#payouts" className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
                Add a payout account
              </Link>
            ) : (
              <PayoutButton
                amount={formatCurrency(balance.available, currency)}
                destination={`${profile.payoutMethod}, ending ${profile.payoutAccountNumber.slice(-4)}`}
              />
            )}
          </div>
          <dl className="mt-6 space-y-1.5 border-t-2 border-ink/20 pt-4">
            {(
              [
                ["Received", balance.received],
                ["Fees", balance.fees],
                ["Paid out or requested", balance.paidOut],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt>{label}</dt>
                <dd className="font-semibold tabular-nums">{formatCurrency(value, currency)}</dd>
              </div>
            ))}
          </dl>
        </section>

          {payouts.length > 0 && (
            <section className="panel p-6">
              <h2 className="text-2xl font-bold">Payouts</h2>
              <ul className="mt-2 divide-y divide-border">
                {payouts.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <p className="font-semibold">{formatCurrency(Number(p.amount), p.currency)}</p>
                      <p className="text-muted-foreground">
                        {p.method}, {formatDate(p.createdAt)}
                        {p.note && `. ${p.note}`}
                      </p>
                    </div>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <section className="panel p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-sans text-base font-semibold tracking-normal">Last {days} days</h2>
                <p className="mt-2 font-display text-4xl leading-tight">{formatCurrency(current, currency)}</p>
                {change !== null && (
                  <p className="mt-1 text-muted-foreground">
                    {change === 0 ? "Same as" : `${Math.abs(change)}% ${change > 0 ? "more" : "less"} than`} the{" "}
                    {days} days before
                  </p>
                )}
              </div>
              <nav className="flex rounded-xl bg-muted p-1" aria-label="Date range">
                {RANGES.map((r) => (
                  <Link
                    key={r}
                    href={`/dashboard?range=${r}`}
                    scroll={false}
                    aria-current={r === days ? "true" : undefined}
                    className={cn("rounded-lg px-3 py-1.5 text-sm font-semibold", r === days && "bg-card")}
                  >
                    {r} days
                  </Link>
                ))}
              </nav>
            </div>
            <div className="mt-6">
              <AmountChart data={dailyBuckets(tips, days)} currency={currency} label={`Tips per day, last ${days} days`} />
            </div>
          </section>

          <section className="panel p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Latest tips</h2>
              <Link href="/dashboard/tips" className="font-semibold text-primary underline-offset-4 hover:underline">
                All tips
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="mt-3 text-muted-foreground">
                None yet. Copy your link above and send it to someone you&apos;ve helped.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {recent.map((t) => {
                  const name = t.isAnonymous ? "Anonymous" : t.supporterName || "Supporter";
                  return (
                    <li key={t.id} className="flex items-center gap-4 py-3.5">
                      <Avatar name={name} />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{name}</p>
                        <p className="truncate text-muted-foreground">{t.message || formatRelativeTime(t.createdAt)}</p>
                      </div>
                      <p className="font-display text-base whitespace-nowrap">{formatCurrency(Number(t.amount), t.currency)}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
