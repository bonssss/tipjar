"use client";

import * as React from "react";
import { processPayoutAction, refundTipAction } from "@/actions/payouts";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

type Result = { success: boolean; error?: string; message?: string };

function useRun() {
  const toast = useToast();
  const [busy, start] = React.useTransition();
  const run = (action: () => Promise<Result>) =>
    start(async () => {
      const res = await action();
      toast(res.message ?? res.error ?? "Done", res.success ? "success" : "error");
    });
  return { busy, run };
}

export function PayoutActions({ id }: { id: string }) {
  const { busy, run } = useRun();
  return (
    <div className="flex gap-3">
      <Button
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => {
          const note = window.prompt("Why wasn't it sent? The creator will see this.");
          if (note !== null) run(() => processPayoutAction(id, "REJECTED", note));
        }}
      >
        Reject
      </Button>
      <Button
        size="sm"
        disabled={busy}
        onClick={() => window.confirm("Has the money been sent?") && run(() => processPayoutAction(id, "PAID"))}
      >
        Mark as sent
      </Button>
    </div>
  );
}

export function RefundButton({ paymentId }: { paymentId: string }) {
  const { busy, run } = useRun();
  return (
    <Button
      variant="destructive"
      size="sm"
      disabled={busy}
      onClick={() => window.confirm("Already refunded in Chapa?") && run(() => refundTipAction(paymentId))}
    >
      Mark as refunded
    </Button>
  );
}
