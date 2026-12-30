# Subscription management

Users manage their own subscription — upgrade, downgrade, cancel, update
payment method, download invoices — in the Stripe Customer Portal, Stripe's
hosted billing pages. This app never builds its own card or cancellation
forms.

## How it works

1. The dashboard (`/dashboard`) reads the user's latest subscription row
   from our database (`getCurrentSubscription` in
   `src/lib/billing/subscription.ts`) and shows the plan, status, and
   renewal or cancellation date. Reads never call the Stripe API.
2. "Manage subscription" runs the `createPortalSession` server action
   (`src/lib/billing/actions.ts`), which creates a Customer Portal session
   for the user's stored Stripe Customer and redirects to Stripe. The
   return URL brings the user back to `/dashboard`.
3. Anything the user changes in the portal — plan switch, cancellation,
   payment method — fires `customer.subscription.updated` (or `.deleted`)
   webhooks, and the webhook handler updates the local row. The portal
   redirect itself changes nothing in our database; see
   [webhooks.md](webhooks.md).
4. A user who has never checked out has no Stripe Customer, so there is
   nothing to manage: the action sends them to `/pricing` instead of
   creating an empty customer.

## Access rules

`hasActiveAccess` decides whether a subscription grants access:

- `active`, `trialing`, and `past_due` grant access. `past_due` is
  included on purpose: Stripe is retrying the payment, and cutting a
  customer off on the first failed charge creates more problems than it
  solves.
- `canceled`, `unpaid`, `incomplete`, `incomplete_expired`, and `paused`
  do not grant access.

The plan shown on the dashboard is resolved from the subscription's stored
Stripe Price ID (`getPlanIdForPriceId`), so a plan switch in the portal is
reflected as soon as the webhook lands.

## Setup

The Customer Portal has to be enabled once in the Stripe dashboard:
**Settings → Billing → Customer portal**. Choose what customers can do
there — switch plans (add both Products/Prices), cancel, update payment
methods — and save. Without this step, creating a portal session fails.

No extra environment variables are needed beyond the ones in
[billing.md](billing.md).
