# Roadmap

Built in small, complete daily increments — one meaningful change per day, each leaving the repository in a working state. Days are sequential build steps, not calendar promises; a step may shift if a previous one needs more work.

## First 14 days

| Day | Increment | Commit type |
| --- | --- | --- |
| 1 | Create repository with README, architecture, roadmap, and `.gitignore` | `docs:` |
| 2 | Scaffold Next.js (App Router) + TypeScript + Tailwind; landing page shell; `.env.example` | `feat:` |
| 3 | PostgreSQL + Drizzle setup: schema for `users`, `organizations`, `organization_members`; first migration | `feat:` |
| 4 | Auth: sign-up/sign-in with hashed passwords and server-side sessions (httpOnly cookie) | `feat:` |
| 5 | RBAC: `admin`/`member` roles, server-side guards on protected routes, seed admin user script | `feat:` |
| 6 | Zod validation layer for auth forms and API routes; consistent error responses | `feat:` |
| 7 | Stripe setup: product/price config, Checkout session creation from a pricing page | `feat:` |
| 8 | Webhook endpoint: signature verification + `webhook_events` idempotency table | `feat:` |
| 9 | Subscription lifecycle handlers: created/updated/deleted, `past_due` handling; local state sync | `feat:` |
| 10 | Billing settings page: current plan, Stripe Customer Portal link (upgrade/downgrade/cancel) | `feat:` |
| 11 | Access gating: paid features check subscription state; graceful `past_due`/`canceled` UX | `feat:` |
| 12 | Admin dashboard: users list, subscriptions list, basic revenue/plan overview | `feat:` |
| 13 | Vitest tests: webhook idempotency (duplicate delivery), state transitions, RBAC guards | `test:` |
| 14 | GitHub Actions CI (typecheck/lint/test) + Dockerfile + README setup instructions verified end-to-end | `ci:` / `docs:` |

## After day 14

- Screenshots and a short demo walkthrough in the README
- Password reset and email verification flows
- Organization invites and member management
- Audit log for admin actions
- Optional: OAuth sign-in, usage-based billing example

## Rules for every increment

- Real, working change — no empty or cosmetic-only commits.
- No secrets in code or commits; `.env.example` placeholders only.
- Update the README feature checklist when a planned feature actually lands.
- Run typecheck/tests before committing code changes.
