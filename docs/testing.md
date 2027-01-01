# Testing

Unit tests run with [Vitest](https://vitest.dev). They cover the pure logic
where a bug costs money or locks people out, and they need no database,
Stripe account, or network:

```bash
npm test          # run once
npm run test:watch
```

## What's covered

- `src/lib/billing/access.test.ts` — `hasActiveAccess` for every
  subscription status (including the `past_due` grace period), and mapping
  a stored Stripe Price ID back to a plan.
- `src/lib/billing/plans.test.ts` — plan lookup and Price ID resolution
  from the environment, including missing and whitespace-only values.
- `src/lib/auth/password.test.ts` — scrypt hash/verify round-trip, wrong
  passwords, malformed stored hashes, and per-hash random salts.

## Design note

The access rules live in `src/lib/billing/access.ts`, separate from the
database queries in `subscription.ts`, so the tests import them without
opening a database connection. `subscription.ts` re-exports them, so
callers don't care which file a rule lives in.

Tests sit next to the code they cover (`*.test.ts`) and stub environment
variables with `vi.stubEnv`, so they never depend on a local `.env`.
