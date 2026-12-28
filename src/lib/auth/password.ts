import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

function scryptAsync(
  password: string,
  salt: Buffer,
  keyLength: number,
  params: { N: number; r: number; p: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, params, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

// scrypt parameters. They are stored in the hash string itself, so they can
// be raised later without breaking hashes created with older values.
const PARAMS = { N: 16384, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/**
 * Hash a password for storage. Format:
 * `scrypt$N$r$p$salt$hash` (salt and hash are base64url).
 * The plain password is never stored or logged.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derived = (await scryptAsync(password, salt, KEY_LENGTH, {
    ...PARAMS,
  })) as Buffer;
  return [
    "scrypt",
    PARAMS.N,
    PARAMS.r,
    PARAMS.p,
    salt.toString("base64url"),
    derived.toString("base64url"),
  ].join("$");
}

/** Check a password against a stored hash, in constant time. */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;

  const [, n, r, p, saltPart, hashPart] = parts;
  const expected = Buffer.from(hashPart, "base64url");
  if (expected.length === 0) return false;

  const derived = (await scryptAsync(
    password,
    Buffer.from(saltPart, "base64url"),
    expected.length,
    { N: Number(n), r: Number(r), p: Number(p) },
  )) as Buffer;

  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

// A real scrypt hash of a random throwaway password. Sign-in verifies
// against this when the email does not exist, so "no such user" takes about
// as long as "wrong password" and does not leak which emails are registered.
export const DUMMY_PASSWORD_HASH =
  "scrypt$16384$8$1$mtN8PyqCQK7JLFX88NpNPw$0cprgIV9GxjB5utURULF2dwJO5OEx3dX9fqTI97oKC8h8gaqcaAj3M-ubdTsKJYbSaDnurYK9XcjoKfKV1KcPA";
