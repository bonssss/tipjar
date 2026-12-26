import { isMockPaymentsEnabled } from "@/lib/env";
import { ChapaPaymentProvider } from "./chapa-provider";
import { MockPaymentProvider } from "./mock-provider";
import type { PaymentProvider } from "./types";

/** Provider for new payments. Decided by server configuration only. */
export function getActiveProvider(): PaymentProvider {
  return isMockPaymentsEnabled() ? new MockPaymentProvider() : new ChapaPaymentProvider();
}

/** Provider that handled an existing payment. */
export function getProviderFor(name: string): PaymentProvider {
  return name === "CHAPA" ? new ChapaPaymentProvider() : new MockPaymentProvider();
}
