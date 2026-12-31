# Admin dashboard

`/admin` is a read-only overview for users with the `admin` role: total
users, admin count, active subscriptions, processed Stripe webhook events,
subscriptions broken down by status, the active plan mix, and the ten most
recent sign-ups with each user's latest subscription.

## Access control

The page starts with `requireRole("admin")` from `src/lib/auth/guards.ts`.
Anonymous visitors are sent to sign-in, and signed-in members are sent back
to their own dashboard — the admin view is never rendered for them. The
user dashboard only shows the "Admin dashboard" link to admins, but the
guard is what actually protects the route; hiding a link is not access
control.

There is no UI for granting the admin role yet. Promote a user directly in
the database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

## Where the numbers come from

All aggregates live in `src/lib/admin/queries.ts` and read the local
PostgreSQL database only. Subscription rows are written by the Stripe
webhook handler (see [webhooks.md](webhooks.md)), so the admin view never
calls the Stripe API and cannot disagree with what users see on their own
dashboard.

"Active subscriptions" counts the statuses that grant access — `active`,
`trialing`, and `past_due` — matching `hasActiveAccess` in
`src/lib/billing/subscription.ts`.

## Why there is no revenue figure

Plan amounts live in Stripe Prices, not in this codebase (see
[billing.md](billing.md)). The dashboard therefore shows how many active
subscriptions sit on each plan instead of an MRR number computed from
amounts that could drift from what Stripe actually charges. If you want
revenue here, read it from Stripe's reporting or store the amount on the
subscription row when the webhook syncs it.
