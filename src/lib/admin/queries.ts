import { count, desc, eq, inArray } from "drizzle-orm";

import { plans } from "@/lib/billing/plans";
import { getPlanIdForPriceId } from "@/lib/billing/subscription";
import { db } from "@/lib/db";
import { subscriptions, users, webhookEvents } from "@/lib/db/schema";

/**
 * Read-only aggregates for the admin dashboard. Everything here reads the
 * local database — subscription rows are kept in sync by Stripe webhooks,
 * so the admin view never calls the Stripe API and stays fast.
 *
 * Note there is no revenue figure: plan amounts live in Stripe Prices, not
 * in this codebase, so the dashboard shows the plan mix instead of
 * inventing an MRR number that could drift from what Stripe charges.
 */

// Statuses that mean a customer currently has access (see hasActiveAccess).
const ACCESS_STATUSES = ["active", "trialing", "past_due"] as const;

export async function getAdminOverview() {
  const [userCount] = await db.select({ value: count() }).from(users);
  const [adminCount] = await db
    .select({ value: count() })
    .from(users)
    .where(eq(users.role, "admin"));
  const [webhookCount] = await db
    .select({ value: count() })
    .from(webhookEvents);

  // Subscription counts per status, e.g. { active: 12, canceled: 3 }.
  const statusRows = await db
    .select({ status: subscriptions.status, value: count() })
    .from(subscriptions)
    .groupBy(subscriptions.status);
  const subscriptionsByStatus = Object.fromEntries(
    statusRows.map((row) => [row.status, row.value]),
  ) as Partial<Record<(typeof subscriptions.status.enumValues)[number], number>>;

  const activeSubscriptions = ACCESS_STATUSES.reduce(
    (total, status) => total + (subscriptionsByStatus[status] ?? 0),
    0,
  );

  // Active subscriptions grouped by Stripe Price ID, mapped back to plan
  // names. A price that is no longer in the catalogue counts as "other".
  const priceRows = await db
    .select({ priceId: subscriptions.stripePriceId, value: count() })
    .from(subscriptions)
    .where(inArray(subscriptions.status, [...ACCESS_STATUSES]))
    .groupBy(subscriptions.stripePriceId);

  const planMix = plans.map((plan) => ({ planId: plan.id, name: plan.name, value: 0 }));
  let otherPlans = 0;
  for (const row of priceRows) {
    const planId = getPlanIdForPriceId(row.priceId);
    const entry = planMix.find((item) => item.planId === planId);
    if (entry) entry.value += row.value;
    else otherPlans += row.value;
  }

  // Latest sign-ups with each user's most recent subscription, if any.
  const recentUsers = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(10);

  const recentSubscriptions =
    recentUsers.length === 0
      ? []
      : await db
          .select()
          .from(subscriptions)
          .where(
            inArray(
              subscriptions.userId,
              recentUsers.map((user) => user.id),
            ),
          )
          .orderBy(desc(subscriptions.createdAt));

  const latestByUser = new Map<string, (typeof recentSubscriptions)[number]>();
  for (const subscription of recentSubscriptions) {
    // Rows come newest-first, so the first one per user is the latest.
    if (!latestByUser.has(subscription.userId)) {
      latestByUser.set(subscription.userId, subscription);
    }
  }

  return {
    totalUsers: userCount?.value ?? 0,
    totalAdmins: adminCount?.value ?? 0,
    processedWebhookEvents: webhookCount?.value ?? 0,
    activeSubscriptions,
    subscriptionsByStatus,
    planMix,
    otherPlans,
    recentUsers: recentUsers.map((user) => ({
      ...user,
      subscription: latestByUser.get(user.id) ?? null,
    })),
  };
}
