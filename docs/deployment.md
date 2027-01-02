# Docker and CI

## Docker

The `Dockerfile` builds a small production image in three stages
(dependencies, build, runner) and runs the Next.js standalone server as a
non-root user. That needs `output: "standalone"` in `next.config.ts`.

```bash
docker build -t nextjs-saas-starter .
docker run --rm -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:password@host:5432/dbname" \
  -e NEXT_PUBLIC_APP_URL="http://localhost:3000" \
  nextjs-saas-starter
```

Add the Stripe variables from `.env.example` the same way if you want
billing to work. Real secrets belong in your host's environment settings,
never in the image.

One build detail: the builder stage sets a placeholder `DATABASE_URL`
because `src/lib/db` throws when the variable is missing. No page connects
to the database during the build (authenticated pages render dynamically),
and the placeholder does not carry into the runner image.

## Docker Compose (app + PostgreSQL)

For a local stack with its own database:

```bash
docker compose up -d db        # PostgreSQL on localhost:5432
DATABASE_URL="postgresql://saas:saas@localhost:5432/saas" npm run db:migrate
docker compose up --build app  # app on http://localhost:3000
```

Migrations run from your machine because the standalone image does not
include drizzle-kit. The compose credentials (`saas`/`saas`) are local
defaults only — change them before using the file on any shared host.

## GitHub Actions CI

`.github/workflows/ci.yml` runs on every push to `main` and on pull
requests, with two jobs:

- **Typecheck, lint, test, build** — Node 22, `npm ci`, then
  `npm run typecheck`, `npm run lint`, `npm test`, and a production build.
- **Docker image build** — builds the `Dockerfile` so a broken image is
  caught in CI, not on deploy day.

The build step uses the same placeholder `DATABASE_URL` as the Docker
builder stage. No secrets are needed for CI to pass.
