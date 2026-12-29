import { handleStripeEvent } from "@/lib/billing/webhooks";
import { getStripe } from "@/lib/billing/stripe";

// Stripe signature verification needs the exact raw body and Node crypto,
// so this route must not run on the edge runtime or parse the JSON first.
export const runtime = "nodejs";

/**
 * POST /api/stripe/webhook
 *
 * Verifies the Stripe signature, then applies the event idempotently
 * (see src/lib/billing/webhooks.ts). Returns 400 for a bad signature so
 * forged requests are rejected, and 500 when applying a verified event
 * fails, which tells Stripe to retry the delivery later.
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || webhookSecret === "whsec_replace_me") {
    console.error("STRIPE_WEBHOOK_SECRET is not set; rejecting webhook.");
    return new Response("Webhook secret not configured", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  const payload = await request.text();

  let event;
  try {
    event = getStripe().webhooks.constructEvent(
      payload,
      signature,
      webhookSecret,
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    await handleStripeEvent(event);
  } catch (error) {
    console.error(`Failed to handle Stripe event ${event.id}:`, error);
    return new Response("Webhook handler failed", { status: 500 });
  }

  return Response.json({ received: true });
}
