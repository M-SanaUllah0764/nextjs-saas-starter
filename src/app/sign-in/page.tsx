import type { Metadata } from "next";
import Link from "next/link";

import { AuthForm } from "@/components/auth-form";
import { SiteHeader } from "@/components/site-header";
import { signIn } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Sign in — Next.js SaaS Starter" };

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteHeader />
      <main className="mx-auto w-full max-w-md px-6 py-16">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Welcome back. Sign in to your account.
        </p>
        <AuthForm
          action={signIn}
          submitLabel="Sign in"
          pendingLabel="Signing in…"
          passwordAutoComplete="current-password"
        />
        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          No account yet?{" "}
          <Link href="/sign-up" className="font-medium underline">
            Create one
          </Link>
        </p>
      </main>
    </div>
  );
}
