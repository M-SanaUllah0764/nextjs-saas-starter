import { desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { subscriptions, type Subscription } from "@/lib/db/schema";

// Re-exported so existing imports keep working; the rules themselves live
// in access.ts, where they can be tested without a database.
export { getPlanIdForPriceId, hasActiveAccess } from "./access";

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
