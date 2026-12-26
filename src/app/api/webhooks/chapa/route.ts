import { NextRequest, NextResponse } from "next/server";
import { isValidWebhookSignature } from "@/lib/payments/chapa-response";
import { verifyByReference } from "@/lib/payments/settle";

/**
 * The payload is only a hint about which payment to look up. The result always
 * comes from asking Chapa, so a forged webhook can't complete a payment.
 */
async function handle(reference: unknown) {
  if (typeof reference !== "string" || !reference) {
    return NextResponse.json({ error: "Transaction reference missing" }, { status: 400 });
  }
  await verifyByReference(reference);
  // Same answer whether or not the reference exists
  return NextResponse.json({ received: true });
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const secret = process.env.CHAPA_WEBHOOK_SECRET?.trim();
  if (secret && !isValidWebhookSignature(raw, req.headers.get("x-chapa-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") body = parsed;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  // v2 sends merchant_reference, v1 sends tx_ref
  return handle(body.merchant_reference || body.tx_ref || body.trx_ref);
}

/** Chapa v1 calls callback_url with GET. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  return handle(q.get("trx_ref") || q.get("tx_ref"));
}
