import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { getAdminOverview } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/guards";
import { getPlan } from "@/lib/billing/plans";
import { getPlanIdForPriceId } from "@/lib/billing/subscription";

export const metadata: Metadata = { title: "Admin — Next.js SaaS Starter" };

// Always read fresh numbers; never serve a cached admin view.
export const dynamic = "force-dynamic";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

export default async function AdminPage() {
  // Members are sent back to their own dashboard by the guard.
  await requireRole("admin");
  const overview = await getAdminOverview();

  const statusEntries = Object.entries(overview.subscriptionsByStatus).sort(
    ([, a], [, b]) => (b ?? 0) - (a ?? 0),
  );

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Admin dashboard
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Users, subscriptions, and plan mix, read from the local database
              that Stripe webhooks keep in sync.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
          >
            Back to dashboard
          </Link>
        </div>

        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total users" value={overview.totalUsers} />
          <StatCard label="Admins" value={overview.totalAdmins} />
          <StatCard
            label="Active subscriptions"
            value={overview.activeSubscriptions}
          />
          <StatCard
            label="Webhook events processed"
            value={overview.processedWebhookEvents}
          />
        </section>

        <section className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
            <h2 className="font-semibold">Subscriptions by status</h2>
            {statusEntries.length === 0 ? (
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                No subscriptions yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {statusEntries.map(([status, value]) => (
                  <li key={status} className="flex justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">
                      {status.replaceAll("_", " ")}
                    </span>
                    <span className="font-medium">{value}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
            <h2 className="font-semibold">Active plan mix</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {overview.planMix.map((entry) => (
                <li key={entry.planId} className="flex justify-between">
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {entry.name}
                  </span>
                  <span className="font-medium">{entry.value}</span>
                </li>
              ))}
              {overview.otherPlans > 0 && (
                <li className="flex justify-between">
                  <span className="text-zinc-600 dark:text-zinc-400">
                    Other / retired prices
                  </span>
                  <span className="font-medium">{overview.otherPlans}</span>
                </li>
              )}
            </ul>
            <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Amounts live in Stripe Prices, so this shows counts per plan
              rather than a revenue figure that could drift from Stripe.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
          <h2 className="font-semibold">Recent sign-ups</h2>
          {overview.recentUsers.length === 0 ? (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              No users yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                    <th className="py-2 pr-4 font-medium">User</th>
                    <th className="py-2 pr-4 font-medium">Role</th>
                    <th className="py-2 pr-4 font-medium">Joined</th>
                    <th className="py-2 font-medium">Subscription</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentUsers.map((user) => {
                    const planId = user.subscription
                      ? getPlanIdForPriceId(user.subscription.stripePriceId)
                      : null;
                    const plan = planId ? getPlan(planId) : null;
                    return (
                      <tr
                        key={user.id}
                        className="border-b border-zinc-100 last:border-0 dark:border-zinc-900"
                      >
                        <td className="py-2 pr-4">
                          {user.name ? `${user.name} · ` : ""}
                          {user.email}
                        </td>
                        <td className="py-2 pr-4">{user.role}</td>
                        <td className="py-2 pr-4">
                          {user.createdAt.toLocaleDateString()}
                        </td>
                        <td className="py-2">
                          {user.subscription
                            ? `${plan ? `${plan.name} · ` : ""}${user.subscription.status.replaceAll("_", " ")}`
                            : "none"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
