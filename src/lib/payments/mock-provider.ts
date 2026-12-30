import type { CheckoutParams, CheckoutResult, GatewayResult, PaymentProvider } from "./types";

/** Local stand-in for Chapa. The outcome is chosen on /tip/checkout/[reference]. */
export class MockPaymentProvider implements PaymentProvider {
  name = "MOCK_PAY" as const;

  async createCheckout({ transactionReference }: CheckoutParams): Promise<CheckoutResult> {
    return { ok: true, checkoutUrl: `/tip/checkout/${transactionReference}` };
  }

  async fetchStatus(): Promise<GatewayResult> {
    return { status: "PENDING" };
  }
}
