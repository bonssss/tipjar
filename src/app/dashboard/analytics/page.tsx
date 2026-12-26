import { AmountChart } from "@/components/dashboard/AmountChart";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { monthlyBuckets } from "@/lib/stats";
import { formatCurrency } from "@/lib/utils";

export const metadata = { title: "Analytics" };

const NOTES = ["#ffc21a", "#2fc9b0", "#b79bff", "#d4f25a"];

const SIZES = [
  { label: "Under 100", max: 100 },
  { label: "100 to 249", max: 250 },
  { label: "250 to 499", max: 500 },
  { label: "500 to 999", max: 1000 },
  { label: "1,000 and up", max: Infinity },
];

function CountList({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  const most = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="panel p-6">
      <h2 className="text-2xl font-bold">{title}</h2>
      <dl className="mt-4 space-y-3.5">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex justify-between gap-4">
              <dt>{r.label}</dt>
              <dd className="font-semibold tabular-nums">{r.count}</dd>
            </div>
            <div className="mt-1 h-3 rounded-full bg-muted">
              <div className="h-full rounded-full bg-hot" style={{ width: `${(r.count / most) * 100}%` }} />
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default async function DashboardAnalyticsPage() {
  const session = await requireAuth();
  const profile = await db.profile.findUniqueOrThrow({ where: { userId: session.id } });
  const { currency } = profile;
  const rows = await db.tip.findMany({
    where: { recipientId: session.id, status: "COMPLETED", currency },
    select: {
      amount: true,
      createdAt: true,
      isAnonymous: true,
      payment: { select: { paymentMethod: true } },
    },
  });
  const tips = rows.map((t) => ({ ...t, amount: Number(t.amount) }));
  const total = tips.reduce((s, t) => s + t.amount, 0);

  const sizes = SIZES.map(({ label, max }, i) => ({
    label,
    count: tips.filter((t) => t.amount < max && t.amount >= (i ? SIZES[i - 1].max : 0)).length,
  }));

  const methods = new Map<string, number>();
  for (const t of tips) {
    const m = t.payment?.paymentMethod || "Not recorded";
    methods.set(m, (methods.get(m) ?? 0) + 1);
  }

  const facts = [
    ["Tips", tips.length.toLocaleString("en-US")],
    ["Average tip", formatCurrency(tips.length ? total / tips.length : 0, currency)],
    ["Largest tip", formatCurrency(Math.max(0, ...tips.map((t) => t.amount)), currency)],
    ["Anonymous", tips.length ? `${Math.round((tips.filter((t) => t.isAnonymous).length / tips.length) * 100)}%` : "0%"],
  ];

  return (
    <>
      <DashboardHeader title="Analytics" />
      <div className="space-y-5 px-4 pt-7 sm:px-8">
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {facts.map(([label, value], i) => (
            <div key={label} className="note px-6 py-5" style={{ "--note": NOTES[i] } as React.CSSProperties}>
              <dt className="font-semibold">{label}</dt>
              <dd className="mt-1 font-display text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
        <section className="panel p-6">
          <h2 className="mb-5 text-2xl font-bold">Received each month</h2>
          <AmountChart data={monthlyBuckets(tips, 12)} currency={currency} label="Tips per month, last 12 months" />
        </section>
        <div className="grid gap-5 lg:grid-cols-2">
          <CountList title={`Tip size in ${currency}`} rows={sizes} />
          <CountList
            title="How people paid"
            rows={
              methods.size
                ? [...methods].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count)
                : [{ label: "No tips yet", count: 0 }]
            }
          />
        </div>
      </div>
    </>
  );
}
