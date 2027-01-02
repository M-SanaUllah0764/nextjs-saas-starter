# Next.js SaaS Starter

A production-minded SaaS starter built with Next.js and TypeScript — authentication with role-based access, Stripe subscriptions with idempotent webhooks, and an admin dashboard, backed by PostgreSQL.

> **Status:** Under active development. This project is being built in small, complete daily increments. Features marked _planned_ below are on the [roadmap](docs/roadmap.md) and are not implemented yet.

## Why this exists

Most SaaS starters either skip the hard parts (webhook idempotency, subscription state, access control) or bury them under so much boilerplate that the code is hard to learn from. This starter keeps the architecture explicit and readable: every layer — auth, billing, data, dashboard — is small enough to understand and solid enough to build on.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js (App Router) + React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL with Drizzle ORM |
| Auth | Session-based auth with role-based access control (RBAC) |
| Payments | Stripe Checkout, Customer Portal, webhooks |
| Validation | Zod |
| Testing | Vitest |
| Tooling | Docker, GitHub Actions CI |

## Features

- [x] Next.js App Router scaffold with TypeScript, Tailwind CSS, ESLint, and a landing page shell
- [x] Email/password authentication with scrypt-hashed passwords and server-side sessions ([docs/auth.md](docs/auth.md))
- [x] Role-based access control guards (admin / member) for protected pages
- [x] PostgreSQL schema for users, organizations, sessions, and subscriptions (Drizzle ORM, with migrations)
- [x] Stripe Checkout for subscription sign-up, with one Stripe Customer per user ([docs/billing.md](docs/billing.md))
- [x] Idempotent Stripe webhook handling for the full subscription lifecycle ([docs/webhooks.md](docs/webhooks.md))
- [x] Subscription management (upgrade, downgrade, cancel) via Stripe Customer Portal, with live status on the dashboard ([docs/subscription-management.md](docs/subscription-management.md))
- [x] Admin dashboard (admin role only): user and subscription counts, status breakdown, plan mix, recent sign-ups ([docs/admin.md](docs/admin.md))
- [x] Unit tests (Vitest) for billing access rules, plan/price resolution, and password hashing ([docs/testing.md](docs/testing.md))
- [ ] Zod validation on all inputs and API routes _(planned)_
- [x] Docker image (standalone output, non-root) + Docker Compose with PostgreSQL, and GitHub Actions CI for typecheck/lint/test/build ([docs/deployment.md](docs/deployment.md))

See [docs/roadmap.md](docs/roadmap.md) for the build order and [docs/architecture.md](docs/architecture.md) for the design.

## Getting started

```bash
git clone https://github.com/M-SanaUllah0764/nextjs-saas-starter.git
cd nextjs-saas-starter
cp .env.example .env   # set DATABASE_URL and Stripe keys/prices (docs/billing.md)
npm install
npm run db:migrate     # create the tables (see docs/database.md)
npm run dev
```

Open http://localhost:3000. Other scripts: `npm test`, `npm run build`, `npm run typecheck`, `npm run lint`.

Prefer containers? `docker compose up -d db`, run the migration, then `docker compose up --build app` — see [docs/deployment.md](docs/deployment.md).

## Author

**Muhammad Sanaullah** — Team Lead & Full Stack Engineer (React, Next.js, Node.js, TypeScript), Lahore, Pakistan.
[Portfolio](https://m-sanaullah.netlify.app) · [LinkedIn](https://www.linkedin.com/in/m-sanaullah-eng/) · [GitHub](https://github.com/M-SanaUllah0764)

Open to remote roles and freelance projects.
