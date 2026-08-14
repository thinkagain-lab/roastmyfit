import type { PaymentProvider } from "./types";

/** Mock unlock price shown in UI. Swap provider when wiring Razorpay/Stripe. */
export const UNLOCK_PRICE_INR = 49;
export const UNLOCK_LABEL = `Unlock for ₹${UNLOCK_PRICE_INR}`;

export const PAYMENT_PROVIDER: PaymentProvider =
  (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER as PaymentProvider) || "mock";

/**
 * Placeholder for future Razorpay/Stripe checkout.
 * Today: client calls this conceptually via /api/roast?action=unlock after mock pay.
 */
export type CheckoutSession = {
  provider: PaymentProvider;
  amountInr: number;
  currency: "INR";
  status: "created" | "paid" | "failed";
  checkoutUrl?: string;
};

export function createMockCheckout(): CheckoutSession {
  return {
    provider: "mock",
    amountInr: UNLOCK_PRICE_INR,
    currency: "INR",
    status: "paid",
  };
}
