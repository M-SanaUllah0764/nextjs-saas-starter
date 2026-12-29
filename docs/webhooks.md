# Stripe webhooks

Webhooks are how subscription state gets into our database. Checkout
creates the subscription in Stripe; the webhook handler copies it into
the `subscriptions` table and keeps it current as it renews, fails
payment, or is cancelled. The browser redirect after checkout is never
trusted as proof of payment.

## Endpoint

`POST /api/stripe/webhook` (`src/app/api/stripe/webhook/route.ts`)

1. Reads the raw request body — signature verification fails if the JSON
   is parsed and re-serialised first.
2. Verifies the `stripe-signature` header against
   `STRIPE_WEBHOOK_SECRET`. Bad signature: `400`, nothing is applied.
3. Hands the verified event to `handleStripeEvent`
   (`src/lib/billing/webhooks.ts`). If applying it throws, the route
   returns `500` so Stripe retries the delivery.

## Idempotency

Stripe delivers each event at least once, and retries until it gets a
`2xx`, so duplicates are normal. `handleStripeEvent` inserts the event
id into `webhook_events` in the same database transaction as the
subscription update:

- First delivery: the insert succeeds and the subscription is synced.
- Redelivery: the unique `stripe_event_id` conflicts, the insert is
  skipped, and the handler returns without touching anything.
- Failure while syncing: the whole transaction rolls back, including
  the event row, so Stripe's retry is treated as a first delivery.

## Events handled

| Event | What happens |
| --- | --- |
| `checkout.session.completed` | Retrieves the new subscription from Stripe and syncs it |
| `customer.subscription.created` | Syncs the subscription |
| `customer.subscription.updated` | Syncs status, price, period end, cancel-at-period-end |
| `customer.subscription.deleted` | Syncs the final `canceled` state |

Any other event type is recorded in `webhook_events` and otherwise
ignored, so the table stays a complete delivery log.

The local user is found from the `userId` subscription metadata set at
checkout, falling back to matching `users.stripe_customer_id`. A
subscription with no matching user is logged and skipped rather than
retried forever.

## Local testing

Install the [Stripe CLI](https://docs.stripe.com/stripe-cli), then:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

`stripe listen` prints a webhook signing secret (`whsec_...`). Put it in
`.env` as `STRIPE_WEBHOOK_SECRET` and restart the dev server. Then run a
test checkout from `/pricing` (card `4242 4242 4242 4242`) and watch the
`subscriptions` and `webhook_events` tables fill in. Sending the same
event again from the Stripe dashboard should change nothing.

In production, create the endpoint in the Stripe dashboard
(Developers → Webhooks) pointing at
`https://your-domain.example/api/stripe/webhook`, subscribe to the four
events above, and use that endpoint's signing secret instead.
