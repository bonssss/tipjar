export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

export interface CheckoutParams {
  transactionReference: string;
  amount: number;
  currency: string;
  creatorName: string;
  supporterName?: string | null;
  supporterEmail?: string | null;
}

export type CheckoutResult =
  | { ok: true; checkoutUrl: string }
  | { ok: false; message: string };

/** What the gateway says happened. Never built from anything the browser sent. */
export interface GatewayResult {
  status: "PENDING" | "COMPLETED" | "FAILED";
  amount?: number;
  currency?: string;
  providerReference?: string;
  paymentMethod?: string;
  fee?: number;
}

export interface PaymentProvider {
  name: "CHAPA" | "MOCK_PAY";
  createCheckout(params: CheckoutParams): Promise<CheckoutResult>;
  /** Asks the gateway for the current state. Throws if it can't be reached. */
  fetchStatus(transactionReference: string): Promise<GatewayResult>;
}
