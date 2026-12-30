import { desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { subscriptions, type Subscription } from "@/lib/db/schema";

import { plans, type PlanId } from "./plans";

/**
 * The user's most recent subscription row, or null if they have never
 * subscribed. Rows are written by the webhook handler, so this is our
 * local copy of Stripe's state — reads never call the Stripe API.
 */
export async function getCurrentSubscription(
  userId: string,
): Promise<Subscription | null> {
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);
  return subscription ?? null;
}

/**
 * Whether a subscription currently grants access. `past_due` still counts:
 * Stripe is retrying the payment, and cutting a paying customer off on the
 * first failed charge creates more support tickets than it saves. Access
 * ends when Stripe moves the subscription to `canceled` or `unpaid`.
 */
export function hasActiveAccess(
  subscription: Subscription | null,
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
