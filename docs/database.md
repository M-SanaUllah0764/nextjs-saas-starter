# Database

PostgreSQL with Drizzle ORM. The schema lives in `src/lib/db/schema.ts` and
the client in `src/lib/db/index.ts`.

## Tables

| Table | Purpose |
| --- | --- |
| `users` | Accounts: email, password hash, role (`admin` / `member`), Stripe customer id |
| `organizations` | Workspaces owned by a user, addressed by a unique slug |
| `memberships` | Which users belong to which organization, and with what role |
| `sessions` | Server-side sessions; only a hash of the token is stored |
| `subscriptions` | Stripe subscription state mirrored locally (status, price, period end) |
| `webhook_events` | Processed Stripe event ids, so redelivered webhooks are skipped |

A few choices worth knowing:

- Subscription status is a Postgres enum matching Stripe's statuses, so an
  unknown status fails at write time instead of drifting through the app.
- `stripe_customer_id`, `stripe_subscription_id`, and `stripe_event_id` are
  unique. Those constraints are the safety net for checkout and webhook
  retries.
- Deleting a user cascades to their organizations, memberships, sessions,
  and subscriptions.

## Setup

```bash
cp .env.example .env   # set DATABASE_URL to your PostgreSQL connection string
npm install
npm run db:migrate     # apply the migrations in ./drizzle
```

## Changing the schema

Edit `src/lib/db/schema.ts`, then:

```bash
npm run db:generate    # writes a new SQL migration into ./drizzle
npm run db:migrate     # applies it
```

Commit the generated migration with the schema change so other environments
stay in sync. `npm run db:studio` opens Drizzle Studio for a quick look at
the data.
