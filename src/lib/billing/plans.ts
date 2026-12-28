/**
 * Plan catalogue. Prices live in Stripe (Products → Prices); this file only
 * maps a plan to the Stripe Price ID configured in the environment, so
 * changing an amount never means changing code.
 */
export const plans = [
  {
    id: "starter",
    name: "Starter",
    description: "For trying the product out with a small team.",
    features: ["Up to 3 seats", "Core dashboard", "Email support"],
    priceEnvVar: "STRIPE_PRICE_STARTER",
  },
  {
    id: "pro",
    name: "Pro",
    description: "For growing teams that need room to scale.",
    features: ["Unlimited seats", "Admin dashboard", "Priority support"],
    priceEnvVar: "STRIPE_PRICE_PRO",
  },
] as const;

export type PlanId = (typeof plans)[number]["id"];

export function getPlan(planId: string) {
  return plans.find((plan) => plan.id === planId) ?? null;
}

/** Resolve a plan's Stripe Price ID, or null when it is not configured. */
export function getPlanPriceId(planId: PlanId): string | null {
  const plan = getPlan(planId);
  if (!plan) return null;
  const priceId = process.env[plan.priceEnvVar]?.trim();
  return priceId ? priceId : null;
}
