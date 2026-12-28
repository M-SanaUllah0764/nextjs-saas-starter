import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { signOut } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Dashboard — Next.js SaaS Starter" };

export default async function DashboardPage() {
  const user = await requireUser();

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
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
            >
              Sign out
            </button>
          </form>
        </div>

        <section className="mt-10 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
          <h2 className="font-semibold">Your subscription</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Subscribe through Stripe Checkout. Your subscription status is
            synced from Stripe webhooks, so it can take a few seconds to
            appear here after paying.
          </p>
          <Link
            href="/pricing"
            className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            View plans
          </Link>
        </section>
      </main>
    </div>
  );
}
