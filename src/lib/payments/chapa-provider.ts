import { getAppUrl } from "@/lib/env";
import { parseChapaV1, parseChapaV2 } from "./chapa-response";
import type { CheckoutParams, CheckoutResult, GatewayResult, PaymentProvider } from "./types";

const V2 = "https://api.chapa.global/v2"; // CHAPA_... keys
const V1 = "https://api.chapa.co/v1"; // CHASECK_... keys

function getSecretKey(): string {
  const key = process.env.CHAPA_SECRET_KEY?.trim();
  if (!key) throw new Error("CHAPA_SECRET_KEY is not set");
  return key;
}

export function isChapaTestMode(): boolean {
  return /TEST/i.test(process.env.CHAPA_SECRET_KEY || "");
}

export class ChapaPaymentProvider implements PaymentProvider {
  name = "CHAPA" as const;

  async createCheckout(params: CheckoutParams): Promise<CheckoutResult> {
    const key = getSecretKey();
    const v2 = key.startsWith("CHAPA_");

    // v2 keys only accept https return addresses. On plain http, leave it out:
    // the supporter stays on Chapa's receipt. v1 keys accept http too.
    const base = getAppUrl();
    const isHttps = base.startsWith("https://");
    const canReturn = isHttps || !v2;
    if (!canReturn) console.warn("Chapa v2 can't return to an http address. Use `npm run dev:https` to test the full flow.");
    const returnUrl = canReturn ? { return_url: `${base}/tip/callback?tx_ref=${params.transactionReference}` } : {};

    const [firstName, ...rest] = (params.supporterName || "Supporter").trim().split(/\s+/);
    const customer = {
      first_name: firstName,
      last_name: rest.join(" ") || "Supporter",
      ...(params.supporterEmail ? { email: params.supporterEmail } : {}),
    };

    const [url, payload] = v2
      ? [
          `${V2}/payments/hosted`,
          {
            amount: Math.round(params.amount * 100),
            currency: params.currency,
            merchant_reference: params.transactionReference,
            customer,
            ...returnUrl,
          },
        ]
      : [
          `${V1}/transaction/initialize`,
          {
            amount: params.amount.toFixed(2),
            currency: params.currency,
            tx_ref: params.transactionReference,
            ...customer,
            ...(isHttps ? { callback_url: `${base}/api/webhooks/chapa` } : {}),
            ...returnUrl,
          },
        ];

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": params.transactionReference,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
      const data = await res.json();
      const checkoutUrl = data?.data?.checkout_url || data?.checkout_url;
      if (typeof checkoutUrl === "string" && checkoutUrl.startsWith("https://")) {
        return { ok: true, checkoutUrl };
      }
      console.error("Chapa rejected the checkout:", res.status, data?.message);
      return { ok: false, message: "Chapa couldn't start this payment. Try again in a moment." };
    } catch (err) {
      console.error("Chapa checkout error:", err instanceof Error ? err.message : err);
      return { ok: false, message: "We couldn't reach Chapa. Check your connection and try again." };
    }
  }

  async fetchStatus(transactionReference: string): Promise<GatewayResult> {
    const key = getSecretKey();
    const v2 = key.startsWith("CHAPA_");
    const ref = encodeURIComponent(transactionReference);
    const res = await fetch(v2 ? `${V2}/payments/${ref}/verify` : `${V1}/transaction/verify/${ref}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    // Not found yet means the supporter hasn't started paying
    if (res.status === 404) return { status: "PENDING" };
    if (res.status === 401 || res.status >= 500) throw new Error(`Chapa verify returned ${res.status}`);
    const body = await res.json();
    return v2 ? parseChapaV2(body) : parseChapaV1(body);
  }
}
