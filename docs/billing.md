# Billing

Stripe Checkout handles subscription sign-up. Card details never touch this
app: the user pays on Stripe's hosted page, and our server only creates the
Checkout Session and later syncs the result from webhooks.

## How it works

1. A signed-in user picks a plan on `/pricing`.
2. `createCheckoutSession` (`src/lib/billing/actions.ts`) makes sure the
   user has a Stripe Customer — created once, stored as
   `users.stripe_customer_id`, reused after that.
3. It creates a Checkout Session in `subscription` mode for that plan's
   Price ID and redirects to Stripe. The user's id travels as
   `client_reference_id`, and `userId`/`planId` are set as subscription
   metadata so the webhook handler knows whose subscription it is.
4. Stripe redirects back to `/billing/success`, which asks Stripe whether
   that session is actually paid. The redirect itself proves nothing.
5. The subscription row in our database is written by the webhook handler
   (see [webhooks.md](webhooks.md)), not by the success page.

## Setup

1. In the Stripe dashboard (test mode), create two Products with recurring
   Prices, e.g. Starter and Pro, monthly.
2. Copy `.env.example` to `.env` and fill in:
   - `STRIPE_SECRET_KEY` — test secret key (`sk_test_...`)
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — test publishable key
   - `STRIPE_PRICE_STARTER` / `STRIPE_PRICE_PRO` — the Price IDs
     (`price_...`) from step 1
   - `NEXT_PUBLIC_APP_URL` — where the app runs, used for return URLs
3. Run the app, sign up, open `/pricing`, and pay with Stripe's test card
   `4242 4242 4242 4242`, any future expiry and CVC.

Plans are defined in `src/lib/billing/plans.ts`. Amounts are not in code:
they come from the Stripe Prices, so the charged amount and the catalogue
can never drift apart. A plan whose Price ID is missing shows as
"Not configured" instead of failing at checkout time.

Never commit a real `.env`. Only the placeholders in `.env.example` belong
in git.

After subscribing, users upgrade, downgrade, or cancel in the Stripe
Customer Portal — see [subscription-management.md](subscription-management.md).
