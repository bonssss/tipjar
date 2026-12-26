"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useMounted } from "@/components/shared/use-mounted";
import type { Bucket } from "@/lib/stats";
import { formatCurrency } from "@/lib/utils";

const tick = { fill: "var(--muted-foreground)", fontSize: 13 };

export function AmountChart({ data, currency, label }: { data: Bucket[]; currency: string; label: string }) {
  const mounted = useMounted();
  if (data.every((d) => d.count === 0)) {
    return <p className="flex h-64 items-center justify-center text-muted-foreground">No tips in this period.</p>;
  }

  return (
    <figure aria-label={label}>
      <div className="h-64" aria-hidden="true">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} barCategoryGap={2}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis
                tick={tick}
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(v: number) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v))}
              />
              <Tooltip
                cursor={{ fill: "var(--muted)" }}
                content={({ active, payload }) => {
                  const d = payload?.[0]?.payload as Bucket | undefined;
                  if (!active || !d) return null;
                  return (
                    <div className="rounded-xl bg-foreground px-3 py-2 text-sm text-background">
                      <p className="font-bold">{formatCurrency(d.amount, currency)}</p>
                      <p>
                        {d.label}, {d.count} {d.count === 1 ? "tip" : "tips"}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="amount" fill="var(--color-hot)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-muted-foreground">Show as a table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="py-1">Period</th>
                <th className="py-1 text-right">Amount</th>
                <th className="py-1 text-right">Tips</th>
              </tr>
            </thead>
            <tbody>
              {data
                .filter((d) => d.count > 0)
                .map((d) => (
                  <tr key={d.label} className="border-t border-border">
                    <td className="py-1">{d.label}</td>
                    <td className="py-1 text-right tabular-nums">{formatCurrency(d.amount, currency)}</td>
                    <td className="py-1 text-right tabular-nums">{d.count}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
