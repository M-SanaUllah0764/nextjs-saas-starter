import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { signOut } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/guards";
import { createPortalSession } from "@/lib/billing/actions";
import { getPlan } from "@/lib/billing/plans";
import {
  getCurrentSubscription,
  getPlanIdForPriceId,
  hasActiveAccess,
} from "@/lib/billing/subscription";

export const metadata: Metadata = { title: "Dashboard — Next.js SaaS Starter" };

export default async function DashboardPage() {
  const user = await requireUser();
  const subscription = await getCurrentSubscription(user.id);
  const planId = subscription
    ? getPlanIdForPriceId(subscription.stripePriceId)
    : null;
  const plan = planId ? getPlan(planId) : null;
  const isActive = hasActiveAccess(subscription);

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {user.name ? `Welcome, ${user.name}` : "Welcome"}
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Signed in as {user.email} · role: {user.role}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
              >
                Admin dashboard
              </Link>
            )}
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>

        <section className="mt-10 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
          <h2 className="font-semibold">Your subscription</h2>
          {subscription ? (
            <>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {plan ? `${plan.name} plan` : "Subscription"} · status:{" "}
                {subscription.status.replaceAll("_", " ")}
                {subscription.currentPeriodEnd
                  ? subscription.cancelAtPeriodEnd
                    ? ` · cancels on ${subscription.currentPeriodEnd.toLocaleDateString()}`
                    : ` · renews on ${subscription.currentPeriodEnd.toLocaleDateString()}`
                  : ""}
                .
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {isActive
                  ? "Upgrade, downgrade, cancel, or update your payment method in the Stripe Customer Portal. Changes sync back here through webhooks, so they can take a few seconds to show."
                  : "This subscription is no longer active. Pick a plan to subscribe again."}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <form action={createPortalSession}>
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Manage subscription
                  </button>
                </form>
                {!isActive && (
                  <Link
                    href="/pricing"
                    className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
                  >
                    View plans
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                You don&apos;t have a subscription yet. Subscribe through
                Stripe Checkout — your status is synced from Stripe webhooks,
                so it can take a few seconds to appear here after paying.
              </p>
              <Link
                href="/pricing"
                className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                View plans
              </Link>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
