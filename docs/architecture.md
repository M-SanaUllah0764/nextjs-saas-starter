# Architecture

Design notes for the Next.js SaaS Starter. This document describes the intended architecture; components are added incrementally per the [roadmap](roadmap.md).

## Overview

A single Next.js application (App Router) serves the marketing pages, the authenticated product, the admin dashboard, and the API/webhook routes. PostgreSQL is the source of truth for users, organizations, and subscription state; Stripe is the source of truth for billing, and the local database mirrors subscription state via webhooks.

```
Browser
   │
   ▼
Next.js app (App Router)
   ├── (marketing)      public pages
   ├── (auth)           sign-in / sign-up
   ├── (app)            authenticated product
   ├── (admin)          admin dashboard (role: admin)
   └── api/
       ├── auth/*       session endpoints
       ├── billing/*    checkout + portal session creation
       └── webhooks/stripe   signed, idempotent event handling
   │
   ├── PostgreSQL (Drizzle ORM)   users, organizations, subscriptions, webhook_events
   └── Stripe                     Checkout, Customer Portal, subscriptions
```

## Key decisions

### Auth and access control
- Email/password auth with passwords hashed using a modern KDF (bcrypt/argon2 class), never stored in plain text.
- Server-side sessions referenced by an httpOnly, secure cookie; no tokens in localStorage.
- Role-based access control with two roles to start: `admin` and `member`. Authorization checks run on the server for every protected route and API handler — hiding UI is never the security boundary.
- Organization membership model: a user belongs to an organization, and the subscription belongs to the organization, so billing and seats can grow beyond a single user.

### Billing and webhooks
- Stripe Checkout (hosted) for sign-up and Stripe Customer Portal for self-serve plan changes, cancellation, and payment-method updates — no card data ever touches this codebase.
- The webhook endpoint is the only writer of subscription state. Checkout success redirects are treated as UX, never as proof of payment.
- **Idempotency:** every incoming Stripe event ID is recorded in a `webhook_events` table with a unique constraint before processing; duplicate deliveries are acknowledged and skipped. Handlers are written so re-processing the same event produces the same state.
- Webhook signatures are verified against the raw request body before any processing.
- Subscription state machine mirrors Stripe statuses (`trialing`, `active`, `past_due`, `canceled`, `unpaid`) and access checks read local state, so the product keeps working even if Stripe is briefly unreachable.

### Data layer
- PostgreSQL via Drizzle ORM: typed schema, SQL migrations checked into the repo, no runtime schema sync in production.
- Core tables: `users`, `organizations`, `organization_members`, `subscriptions`, `webhook_events`, `sessions`.
- All external input (forms, API bodies, query params) validated with Zod at the boundary.

### Testing and delivery
- Vitest unit tests focused on the logic that must not break: webhook event handling (including duplicate delivery), subscription state transitions, and RBAC checks.
- GitHub Actions CI: typecheck, lint, tests on every push/PR.
- Docker image for consistent local/production runs; environment configuration via `.env` (see `.env.example` once the scaffold lands), secrets never committed.

## Non-goals (for now)

- Multi-tenancy beyond organization membership (no per-tenant databases).
- Usage-based/metered billing.
- Social/OAuth sign-in (may be added after the core is solid).
- A component library or design system beyond Tailwind utilities.
