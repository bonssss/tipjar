"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { Azmari } from "@/components/shared/azmari";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export interface TipReceipt {
  reference: string;
  providerReference: string | null;
  amount: number;
  currency: string;
  refunded: boolean;
  paidAt: string;
  creatorName: string;
  backHref: string;
  supporterName: string | null;
  message: string | null;
  thankYou: string | null;
  method: string | null;
  goalTitle: string | null;
  testMode: boolean;
}

/** Shows only what was recorded. Contact details are left out, as this link can be shared. */
export function TipReceiptCard({ receipt: r }: { receipt: TipReceipt }) {
  const rows: [string, string | null][] = [
    ["To", r.creatorName],
    ["From", r.supporterName],
    ["Toward", r.goalTitle],
    ["Paid with", r.method],
    ["Date", formatDateTime(r.paidAt)],
    ["Tiply reference", r.reference],
    ["Chapa reference", r.providerReference],
  ];

  return (
    <article className="mx-auto max-w-lg">
      <h1 className="text-center text-4xl sm:text-5xl">
        {r.refunded ? "This tip was refunded" : `${r.creatorName} got your tip`}
      </h1>
      {r.thankYou && !r.refunded && (
        <p className="mx-auto mt-3 max-w-[44ch] text-center text-lg font-semibold">{r.thankYou}</p>
      )}

      <div className="relative mx-auto mt-4 max-w-80 print:hidden">
        <div className="absolute inset-x-0 top-0 aspect-square rounded-full bg-spot" />
        <Azmari notes={r.refunded ? [] : [Math.round(r.amount)]} className="relative" />
      </div>
      {/* Paper stays white in both themes */}
      <div className="relative rounded-2xl bg-white p-6 text-ink">
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-3xl">{formatCurrency(r.amount, r.currency)}</p>
          {r.testMode && <Badge className="bg-sun text-ink">Test payment</Badge>}
        </div>
        <dl className="mt-5 divide-y divide-ink/15">
          {rows.map(
            ([label, value]) =>
              value && (
                <div key={label} className="flex justify-between gap-6 py-2.5">
                  <dt className="shrink-0 text-ink/75">{label}</dt>
                  <dd className="text-right font-semibold break-all" suppressHydrationWarning>
                    {value}
                  </dd>
                </div>
              )
          )}
        </dl>
        {r.message && <p className="mt-4 rounded-xl bg-pink/40 p-4 break-words">{r.message}</p>}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        <Button variant="outline" className="border-poster text-poster hover:bg-poster/10" onClick={() => window.print()}>
          <Printer className="size-4" /> Print
        </Button>
        <Link href={r.backHref} className={buttonVariants({ variant: "poster" })}>
          Back to {r.creatorName}
        </Link>
      </div>
    </article>
  );
}
