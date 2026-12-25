import { SiteHeader } from "@/components/site-header";

const features = [
  {
    title: "Auth with roles",
    body: "Email/password sign-in, hashed passwords, server-side sessions, and admin/member role guards on protected routes.",
  },
  {
    title: "Stripe subscriptions",
    body: "Checkout, Customer Portal, and idempotent webhook handling for the full subscription lifecycle, including past_due.",
  },
  {
    title: "Admin dashboard",
    body: "Users, subscriptions, and a plan overview — the screens you need once real customers show up.",
  },
];

const stack = [
  "Next.js App Router",
  "TypeScript",
  "Tailwind CSS",
  "PostgreSQL + Drizzle",
  "Stripe",
  "Zod",
  "Vitest",
  "Docker + GitHub Actions",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6">
        <section className="py-20">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
            Under active development
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            A SaaS starter that does not skip the hard parts.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            Authentication with role-based access, Stripe subscriptions with
            idempotent webhooks, and an admin dashboard — kept explicit and
            readable, layer by layer.
          </p>
        </section>

        <section id="features" className="grid gap-6 pb-20 sm:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-xl border border-zinc-200 p-6 dark:border-zinc-800"
            >
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {feature.body}
              </p>
            </article>
          ))}
        </section>

        <section id="stack" className="pb-20">
          <h2 className="font-semibold">Stack</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {stack.map((item) => (
              <li
                key={item}
                className="rounded-full border border-zinc-200 px-3 py-1 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="border-t border-zinc-200 py-8 dark:border-zinc-800">
        <p className="mx-auto w-full max-w-5xl px-6 text-sm text-zinc-500">
          Built by Muhammad Sanaullah — Team Lead &amp; Full Stack Engineer.
        </p>
      </footer>
    </div>
  );
}
