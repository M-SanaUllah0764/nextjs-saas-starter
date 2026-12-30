"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { users, type User } from "@/lib/db/schema";

import { getPlan, getPlanPriceId } from "./plans";
import { getAppUrl, getStripe } from "./stripe";

/**
 * One Stripe Customer per user, created on first checkout and stored on the
 * user row. Reusing it keeps every subscription and invoice for a user
 * under a single customer in Stripe.
 */
async function ensureStripeCustomer(user: User): Promise<string> {
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const customer = await getStripe().customers.create({
    email: user.email,
    name: user.name ?? undefined,
    metadata: { userId: user.id },
  });

  await db
    .update(users)
    .set({ stripeCustomerId: customer.id })
    .where(eq(users.id, user.id));

  return customer.id;
}

/**
 * Start a subscription Checkout Session for the chosen plan and send the
 * user to Stripe's hosted checkout page. The subscription itself is synced
 * back into our database by the webhook handler — the
 * success redirect alone is never trusted as proof of payment.
 */
export async function createCheckoutSession(formData: FormData) {
  const user = await requireUser();

  const planId = String(formData.get("planId") ?? "");
  const plan = getPlan(planId);
  if (!plan) redirect("/pricing?error=unknown-plan");

  const priceId = getPlanPriceId(plan.id);
  if (!priceId) redirect("/pricing?error=not-configured");

  const customerId = await ensureStripeCustomer(user);
  const appUrl = getAppUrl();

  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: user.id,
    line_items: [{ price: priceId, quantity: 1 }],
    // The webhook handler reads userId/planId back off the subscription to
    // know whose row to update.
    subscription_data: {
      metadata: { userId: user.id, planId: plan.id },
    },
    success_url: `${appUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/pricing`,
  });

  if (!session.url) redirect("/pricing?error=checkout-failed");
  redirect(session.url);
}

/**
 * Send the user to the Stripe Customer Portal, where they can upgrade,
 * downgrade, cancel, and update their payment method on Stripe's hosted
 * pages. Changes made there come back through the webhook handler, which
 * keeps the local subscription row in sync — this action never writes
 * subscription state itself.
 *
 * A user with no Stripe Customer has never checked out, so there is
 * nothing to manage yet: send them to pricing instead of creating an
 * empty customer just to open the portal.
 */
export async function createPortalSession() {
  const user = await requireUser();

  if (!user.stripeCustomerId) redirect("/pricing");

  const session = await getStripe().billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${getAppUrl()}/dashboard`,
  });

  redirect(session.url);
}
