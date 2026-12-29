import { eq } from "drizzle-orm";
import type Stripe from "stripe";

import { db } from "@/lib/db";
import { subscriptions, users, webhookEvents } from "@/lib/db/schema";

import { getStripe } from "./stripe";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

type SubscriptionStatus = typeof subscriptions.$inferSelect.status;

const knownStatuses: readonly SubscriptionStatus[] = [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "unpaid",
  "incomplete",
  "incomplete_expired",
  "paused",
];

/**
 * Stripe's status type allows future values our enum does not know yet.
 * Map anything unrecognised to "incomplete" (no access granted) instead
 * of failing the webhook and being retried forever.
 */
function toSubscriptionStatus(status: string): SubscriptionStatus {
  if ((knownStatuses as readonly string[]).includes(status)) {
    return status as SubscriptionStatus;
  }
  console.error(`Unknown Stripe subscription status "${status}".`);
  return "incomplete";
}

/**
 * Find which local user a Stripe subscription belongs to. Checkout sets
 * `userId` in the subscription metadata; subscriptions created outside
 * checkout (e.g. in the Stripe dashboard) fall back to matching the
 * Stripe Customer stored on the user row.
 */
async function resolveUserId(
  tx: Transaction,
  subscription: Stripe.Subscription,
): Promise<string | null> {
  const metadataUserId = subscription.metadata?.userId;
  if (metadataUserId) {
    const [user] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, metadataUserId))
      .limit(1);
    if (user) return user.id;
  }

  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;
  const [user] = await tx
    .select({ id: users.id })
    .from(users)
    .where(eq(users.stripeCustomerId, customerId))
    .limit(1);
  return user?.id ?? null;
}

/** Insert or update the local copy of a Stripe subscription. */
async function syncSubscription(
  tx: Transaction,
  subscription: Stripe.Subscription,
): Promise<void> {
  const userId = await resolveUserId(tx, subscription);
  if (!userId) {
    // Nothing to attach it to. Recording the event as processed (the
    // caller does that) stops Stripe retrying an event we can never apply.
    console.error(
      `Stripe subscription ${subscription.id} has no matching user; skipping sync.`,
    );
    return;
  }

  const item = subscription.items.data[0];
  const values = {
    userId,
    stripeSubscriptionId: subscription.id,
    stripePriceId: item?.price.id ?? "",
    status: toSubscriptionStatus(subscription.status),
    // In the current Stripe API the period end lives on the item.
    currentPeriodEnd: item
      ? new Date(item.current_period_end * 1000)
      : null,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };

  await tx
    .insert(subscriptions)
    .values(values)
    .onConflictDoUpdate({
      target: subscriptions.stripeSubscriptionId,
      set: {
        stripePriceId: values.stripePriceId,
        status: values.status,
        currentPeriodEnd: values.currentPeriodEnd,
        cancelAtPeriodEnd: values.cancelAtPeriodEnd,
      },
    });
}

/**
 * Work out which subscription (if any) an event is about. Done before the
 * database transaction so the Stripe API call for a completed checkout
 * does not hold a transaction open.
 */
async function subscriptionForEvent(
  event: Stripe.Event,
): Promise<Stripe.Subscription | null> {
  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return event.data.object;
    case "checkout.session.completed": {
      const session = event.data.object;
      if (typeof session.subscription !== "string") return null;
      return getStripe().subscriptions.retrieve(session.subscription);
    }
    default:
      return null;
  }
}

/**
 * Apply one verified Stripe event exactly once.
 *
 * Stripe delivers webhooks at least once and retries on failure, so the
 * same event can arrive several times. The event id is inserted into
 * `webhook_events` in the same transaction as the subscription update:
 * a redelivery hits the unique constraint and is skipped, and if applying
 * the event fails the transaction rolls back, so Stripe's retry can
 * still succeed later. Events we do not handle are recorded too, which
 * keeps the table a complete delivery log.
 */
export async function handleStripeEvent(
  event: Stripe.Event,
): Promise<"processed" | "duplicate"> {
  const subscription = await subscriptionForEvent(event);

  return db.transaction(async (tx) => {
    const inserted = await tx
      .insert(webhookEvents)
      .values({ stripeEventId: event.id, type: event.type })
      .onConflictDoNothing({ target: webhookEvents.stripeEventId })
      .returning({ id: webhookEvents.id });

    if (inserted.length === 0) return "duplicate";

    if (subscription) await syncSubscription(tx, subscription);
    return "processed";
  });
}
