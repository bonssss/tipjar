"use client";

import * as React from "react";
import { requestPayoutAction } from "@/actions/payouts";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

export function PayoutButton({ amount, destination }: { amount: string; destination: string }) {
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [busy, start] = React.useTransition();

  return (
    <>
      <Button variant="ink" size="lg" className="w-full" onClick={() => setOpen(true)}>
        Request payout
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`Pay out ${amount}?`}
        description={`It goes to ${destination}. Requests are checked by a person before they're sent.`}
      >
        <Button
          variant="tip"
          size="lg"
          className="w-full"
          disabled={busy}
          onClick={() =>
            start(async () => {
              const res = await requestPayoutAction();
              toast(res.message ?? res.error ?? "", res.success ? "success" : "error");
              setOpen(false);
            })
          }
        >
          {busy ? "Requesting…" : "Request payout"}
        </Button>
      </Dialog>
    </>
  );
}
