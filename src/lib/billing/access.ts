import type { Subscription } from "@/lib/db/schema";

import { plans, type PlanId } from "./plans";

/**
 * Pure billing/access rules, kept separate from the database queries in
 * subscription.ts so they can be unit-tested without a database or Stripe.
 */

/**
 * Whether a subscription currently grants access. `past_due` still counts:
 * Stripe is retrying the payment, and cutting a paying customer off on the
 * first failed charge creates more support tickets than it saves. Access
 * ends when Stripe moves the subscription to `canceled` or `unpaid`.
 */
export function hasActiveAccess(
  subscription: Pick<Subscription, "status"> | null,
): boolean {
  if (!subscription) return false;
  return (
    subscription.status === "active" ||
    subscription.status === "trialing" ||
    subscription.status === "past_due"
  );
}

/**
 * Which plan a stored Stripe Price ID belongs to, by comparing against the
 * Price IDs configured in the environment. Returns null for a price that
 * is no longer in the catalogue (e.g. a retired plan).
 */
export function getPlanIdForPriceId(priceId: string): PlanId | null {
  for (const plan of plans) {
    if (process.env[plan.priceEnvVar]?.trim() === priceId) return plan.id;
  }
  return null;
}
