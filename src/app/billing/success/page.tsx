import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { requireUser } from "@/lib/auth/guards";
import { getStripe } from "@/lib/billing/stripe";

export const metadata: Metadata = {
  title: "Checkout complete — Next.js SaaS Starter",
};

/**
 * Landing page after Stripe Checkout. It only confirms what Stripe reports
 * for this session; the subscription row in our database is written by the
 * webhook handler, never by this redirect.
 */
export default async function BillingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const user = await requireUser();
  const { session_id: sessionId } = await searchParams;

  let paid = false;
  if (sessionId) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      paid =
        session.client_reference_id === user.id &&
        session.payment_status === "paid";
    } catch {
      paid = false;
    }
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        <h1 className="text-2xl font-semibold tracking-tight">
          {paid ? "Thanks — checkout complete" : "Checkout status unclear"}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {paid
            ? "Stripe confirmed this checkout as paid. Your subscription appears on the dashboard once the webhook sync has processed it."
            : "We could not confirm this checkout with Stripe. If you just paid, give it a moment and check your dashboard; if you cancelled, no charge was made."}
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-block rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
        >
          Go to dashboard
        </Link>
      </main>
    </div>
  );
}
