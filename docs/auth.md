# Authentication

Email/password auth with server-side sessions and role-based guards.
The code lives in `src/lib/auth/`; the pages are `/sign-in`, `/sign-up`,
and the protected `/dashboard`.

## How it works

- **Passwords** are hashed with scrypt (Node's built-in `node:crypto`, no
  extra dependency). The stored format is `scrypt$N$r$p$salt$hash`, so the
  cost parameters can be raised later without breaking existing hashes.
  Verification is constant-time. Plain passwords are never stored or logged.
- **Sessions** are opaque random tokens. The browser holds the token in an
  `httpOnly`, `sameSite=lax` cookie (`secure` in production, 30-day expiry);
  the database stores only its SHA-256 hash in the `sessions` table, so a
  database leak does not hand out usable tokens. Sign-out deletes the row,
  which revokes the session immediately.
- **Guards**: `requireUser()` sends anonymous visitors to `/sign-in`;
  `requireRole("admin")` sends members back to their own dashboard. Use them
  at the top of any protected page or server action.
- **Enumeration**: sign-in returns the same "Invalid email or password"
  error for unknown emails and wrong passwords, and verifies against a
  dummy hash for unknown emails so the timing matches too.

## Notes and limits

- New accounts get the `member` role. Promote an admin directly in the
  database for now (`UPDATE users SET role = 'admin' WHERE email = ...`);
  an admin UI comes with the dashboard milestone.
- Email verification and password reset are not implemented yet. They need
  a transactional email provider, so they are deliberately left out of this
  starter's auth core rather than half-built.
- Rate limiting on sign-in attempts is a deployment concern (reverse proxy
  or platform rules) and is not built into the app yet.
