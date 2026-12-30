"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { simulatePaymentAction } from "@/actions/tips";
import { Button } from "@/components/ui/button";

export function MockCheckout({ reference, amount }: { reference: string; amount: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  const finish = async (succeed: boolean) => {
    setBusy(true);
    await simulatePaymentAction(reference, succeed);
    router.push(`/tip/callback?tx_ref=${reference}`);
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-3xl font-extrabold">Test checkout</h1>
      <p className="text-lg text-muted-foreground">
        No real money. In production this page is Chapa&apos;s, and the payment is {amount}.
      </p>
      <Button size="lg" variant="tip" disabled={busy} onClick={() => finish(true)}>
        Pay {amount}
      </Button>
      <Button size="lg" variant="outline" disabled={busy} onClick={() => finish(false)}>
        Decline the payment
      </Button>
    </main>
  );
}
