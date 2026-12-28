import Stripe from "stripe";

/**
 * Lazily-created Stripe client. Creating it at module load would make every
 * page (and the production build) fail on machines without Stripe keys,
 * even pages that never touch billing.
 */
let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey || secretKey === "sk_test_replace_me") {
    throw new Error(
      "STRIPE_SECRET_KEY is not set. Copy .env.example to .env and add your Stripe test secret key (see docs/billing.md).",
    );
  }
  stripe ??= new Stripe(secretKey);
  return stripe;
}

export function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}
