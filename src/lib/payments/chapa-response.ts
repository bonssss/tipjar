import { createHmac, timingSafeEqual } from "node:crypto";
import type { GatewayResult } from "./types";

type Json = Record<string, unknown>;

const obj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);
const num = (v: unknown) => {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : undefined;
};

/** v2 reports amounts and fees in cents. */
export function parseChapaV2(body: unknown): GatewayResult {
  const data = obj(obj(body).data);
  const amount = num(data.amount);
  const fee = num(data.service_fee);
  const status = (str(data.status) || "").toUpperCase();
  return {
    status:
      status === "SUCCESS"
        ? "COMPLETED"
        : ["FAILED", "CANCELLED", "BLOCKED"].includes(status)
          ? "FAILED"
          : "PENDING",
    amount: amount === undefined ? undefined : amount / 100,
    currency: str(data.currency),
    providerReference: str(data.chapa_reference),
    paymentMethod: str(data.payment_method),
    fee: fee === undefined ? undefined : fee / 100,
  };
}

/** v1 reports whole currency units. */
export function parseChapaV1(body: unknown): GatewayResult {
  const root = obj(body);
  const data = obj(root.data);
  const status = (str(data.status) || "").toLowerCase();
  return {
    status:
      root.status === "success" && status === "success"
        ? "COMPLETED"
        : status.startsWith("failed") || status === "cancelled"
          ? "FAILED"
          : "PENDING",
    amount: num(data.amount),
    currency: str(data.currency),
    providerReference: str(data.reference),
    paymentMethod: str(data.method) || str(data.payment_method),
    fee: num(data.charge),
  };
}

export function isValidWebhookSignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody).digest("hex"));
  const given = Buffer.from(signature.trim().toLowerCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}
