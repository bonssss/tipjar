"use client";

import * as React from "react";
import Link from "next/link";
import { Download, RefreshCw } from "lucide-react";
import { syncPendingTransactionsAction } from "@/actions/tips";
import { StatusBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { toCsv } from "@/lib/csv";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface TipRow {
  id: string;
  reference: string;
  name: string;
  email: string | null;
  amount: number;
  currency: string;
  message: string | null;
  status: string;
  method: string | null;
  createdAt: string;
}

const SORTS: Record<string, { label: string; compare: (a: TipRow, b: TipRow) => number }> = {
  newest: { label: "Newest first", compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  oldest: { label: "Oldest first", compare: (a, b) => a.createdAt.localeCompare(b.createdAt) },
  highest: { label: "Largest first", compare: (a, b) => b.amount - a.amount },
  lowest: { label: "Smallest first", compare: (a, b) => a.amount - b.amount },
};

export function TipsHistoryClient({ tips, truncated }: { tips: TipRow[]; truncated: boolean }) {
  const toast = useToast();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("ALL");
  const [sort, setSort] = React.useState("newest");
  const [selected, setSelected] = React.useState<TipRow | null>(null);
  const [checking, startCheck] = React.useTransition();

  const q = search.trim().toLowerCase();
  const rows = tips
    .filter((t) => status === "ALL" || t.status === status)
    .filter((t) => !q || [t.name, t.reference, t.message ?? ""].some((v) => v.toLowerCase().includes(q)))
    .sort(SORTS[sort].compare);

  const check = () =>
    startCheck(async () => {
      try {
        const { checked, updated } = await syncPendingTransactionsAction();
        toast(
          updated
            ? `${updated} ${updated === 1 ? "payment" : "payments"} updated.`
            : checked
              ? "Checked with Chapa. Nothing new yet."
              : "No recent payments left to check."
        );
      } catch {
        toast("We couldn't reach the server. Try again.", "error");
      }
    });

  const exportCsv = () => {
    const csv = toCsv([
      ["Reference", "Supporter", "Amount", "Currency", "Status", "Paid with", "Note", "Date"],
      ...rows.map((t) => [t.reference, t.name, t.amount, t.currency, t.status, t.method ?? "", t.message ?? "", t.createdAt]),
    ]);
    // The byte-order mark makes Excel read Amharic text correctly
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `tiply-tips-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-4 pt-7 sm:px-8">
      <div className="flex flex-wrap gap-3">
        <Input
          type="search"
          aria-label="Search tips"
          placeholder="Search name, note or reference"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-56 flex-1"
        />
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
          <option value="ALL">Any status</option>
          <option value="COMPLETED">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </Select>
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="w-auto">
          {Object.entries(SORTS).map(([key, s]) => (
            <option key={key} value={key}>
              {s.label}
            </option>
          ))}
        </Select>
        {tips.some((t) => t.status === "PENDING") && (
          <Button variant="outline" onClick={check} disabled={checking}>
            <RefreshCw className="size-4" /> {checking ? "Checking…" : "Check pending"}
          </Button>
        )}
        <Button variant="outline" onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="size-4" /> Export CSV
        </Button>
      </div>
      {truncated && <p className="mt-3 text-muted-foreground">Showing your latest 1,000 tips.</p>}

      {rows.length === 0 ? (
        <p className="panel mt-6 p-8 text-center text-muted-foreground">
          {tips.length ? "No tips match. Try another search or status." : "Your tips will be listed here."}
        </p>
      ) : (
        <ul className="panel mt-6 divide-y divide-border overflow-hidden">
          {rows.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setSelected(t)}
                className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left hover:bg-muted focus-visible:-outline-offset-2 md:grid-cols-[13rem_1fr_9rem_6rem]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{t.name}</span>
                  <span className="block text-sm text-muted-foreground" suppressHydrationWarning>
                    {formatDateTime(t.createdAt)}
                  </span>
                </span>
                <span className="order-last col-span-2 truncate text-muted-foreground md:order-none md:col-span-1">
                  {t.message}
                </span>
                <span className="text-right font-display text-lg font-bold">{formatCurrency(t.amount, t.currency)}</span>
                <span className="md:text-right">
                  <StatusBadge status={t.status} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        title={selected ? formatCurrency(selected.amount, selected.currency) : "Tip"}
      >
        {selected && (
          <>
            {selected.message && (
              <p className="mb-4 rounded-xl bg-muted p-4 text-lg break-words">{selected.message}</p>
            )}
            <dl className="divide-y divide-border">
              {(
                [
                  ["From", selected.name],
                  ["Email", selected.email],
                  ["Status", <StatusBadge key="s" status={selected.status} />],
                  ["Paid with", selected.method],
                  ["Date", formatDateTime(selected.createdAt)],
                  ["Reference", selected.reference],
                ] as [string, React.ReactNode][]
              ).map(
                ([label, value]) =>
                  value && (
                    <div key={label} className="flex justify-between gap-6 py-2.5">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="text-right font-semibold break-all">{value}</dd>
                    </div>
                  )
              )}
            </dl>
            {selected.status === "COMPLETED" && (
              <Link
                href={`/tip/callback?tx_ref=${selected.reference}`}
                target="_blank"
                className={buttonVariants({ variant: "outline", className: "mt-5 w-full" })}
              >
                Open receipt
              </Link>
            )}
          </>
        )}
      </Dialog>
    </div>
  );
}
