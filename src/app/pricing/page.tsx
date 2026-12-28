import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";
import { createCheckoutSession } from "@/lib/billing/actions";
import { getPlanPriceId, plans } from "@/lib/billing/plans";

export const metadata: Metadata = { title: "Pricing — Next.js SaaS Starter" };

const errors: Record<string, string> = {
  "unknown-plan": "That plan does not exist. Pick one below.",
  "not-configured":
    "Billing is not configured yet: set the Stripe price IDs in .env (see docs/billing.md).",
  "checkout-failed": "Stripe did not return a checkout page. Try again.",
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? errors[error] : undefined;

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Pricing</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Pick a plan and you will be sent to Stripe Checkout to pay. Amounts
          come from the prices you create in Stripe, so this page never
          hard-codes a number that can drift from what is charged.
        </p>

        {errorMessage ? (
          <p className="mt-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {errorMessage}
          </p>
        ) : null}

        <section className="mt-10 grid gap-6 sm:grid-cols-2">
          {plans.map((plan) => {
            const configured = getPlanPriceId(plan.id) !== null;
            return (
              <article
                key={plan.id}
                className="rounded-xl border border-zinc-200 p-6 dark:border-zinc-800"
              >
                <h2 className="text-lg font-semibold">{plan.name}</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {plan.description}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <form action={createCheckoutSession} className="mt-6">
                  <input type="hidden" name="planId" value={plan.id} />
                  <button
                    type="submit"
                    disabled={!configured}
                    className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {configured ? `Subscribe to ${plan.name}` : "Not configured"}
                  </button>
                </form>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
