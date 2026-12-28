import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Link href="/" className="font-semibold tracking-tight">
          Next.js SaaS Starter
        </Link>
        <nav className="flex items-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
          <Link href="/#features" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            Features
          </Link>
          <Link href="/#stack" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            Stack
          </Link>
          <Link
            href="/pricing"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Pricing
          </Link>
          <a
            href="https://github.com/M-SanaUllah0764/nextjs-saas-starter"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            GitHub
          </a>
          <Link
            href="/sign-in"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
