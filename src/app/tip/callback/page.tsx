import Link from "next/link";
import { MessagePage } from "@/components/shared/message-page";
import { TipReceiptCard } from "@/components/tip/TipReceiptCard";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { isChapaTestMode } from "@/lib/payments/chapa-provider";
import { verifyByReference } from "@/lib/payments/settle";
import { CallbackConfetti } from "./CallbackConfetti";

export const metadata = { title: "Your tip", robots: { index: false } };

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TipCallbackPage({ searchParams }: Props) {
  // Only the reference is used. A "status" in the address proves nothing.
  const params = await searchParams;
  const ref = [params.tx_ref, params.trx_ref, params.reference].find((v) => typeof v === "string" && v) as
    | string
    | undefined;

  const verified = ref ? await verifyByReference(ref) : null;
  const payment = verified
    ? await db.payment.findUnique({
        where: { transactionReference: ref },
        include: { tip: { include: { goal: true, recipient: { include: { profile: true } } } } },
      })
    : null;

  if (!payment || !verified) {
    return (
      <MessagePage
        title="We can't find that payment"
        actions={<Link href="/" className={buttonVariants()}>Go to the home page</Link>}
      >
        Open the link you were sent after paying. If money left your account, contact the person you tipped.
      </MessagePage>
    );
  }

  const { tip } = payment;
  const profile = tip.recipient.profile;
  const creatorName = profile?.displayName ?? tip.recipient.name;
  const back = profile ? `/tip/${profile.username}` : "/";

  if (verified.status === "PENDING") {
    return (
      <MessagePage
        title="Waiting for Chapa"
        actions={
          <>
            {/* A plain link, so the server checks again */}
            <a href={`/tip/callback?tx_ref=${encodeURIComponent(payment.transactionReference)}`} className={buttonVariants()}>
              Check again
            </a>
            <Link href={back} className={buttonVariants({ variant: "outline" })}>
              Back to {creatorName}
            </Link>
          </>
        }
      >
        Your payment isn&apos;t confirmed yet. If you finished paying, it usually takes a minute.
      </MessagePage>
    );
  }

  if (verified.status === "FAILED") {
    return (
      <MessagePage
        title="The payment didn't go through"
        actions={<Link href={back} className={buttonVariants({ variant: "poster" })}>Try again</Link>}
      >
        Nothing was sent to {creatorName}.
      </MessagePage>
    );
  }

  return (
    <main className="min-h-dvh bg-stage px-4 py-8 text-poster print:text-ink print:min-h-0 print:bg-white print:py-0">
      {verified.status === "COMPLETED" && <CallbackConfetti />}
      <TipReceiptCard
        receipt={{
          reference: payment.transactionReference,
          providerReference: payment.providerReference,
          amount: Number(payment.amount),
          currency: payment.currency,
          refunded: verified.status === "REFUNDED",
          paidAt: (payment.paidAt ?? payment.updatedAt).toISOString(),
          creatorName,
          backHref: back,
          supporterName: tip.isAnonymous ? null : tip.supporterName,
          message: tip.message,
          thankYou: profile?.customTipMessage ?? null,
          method: payment.paymentMethod,
          goalTitle: tip.goal?.title ?? null,
          testMode: payment.provider !== "CHAPA" || isChapaTestMode(),
        }}
      />
    </main>
  );
}
