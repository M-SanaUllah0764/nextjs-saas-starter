import { describe, expect, it } from "vitest";

import {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from "./password";

describe("hashPassword / verifyPassword", () => {
  it("verifies the correct password against its hash", async () => {
    const hash = await hashPassword("correct horse battery staple");

    await expect(
      verifyPassword("correct horse battery staple", hash),
    ).resolves.toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("correct horse battery staple");

    await expect(verifyPassword("wrong password", hash)).resolves.toBe(
      false,
    );
  });

  it("never stores the plain password in the hash", async () => {
    const hash = await hashPassword("correct horse battery staple");

    expect(hash).not.toContain("correct horse battery staple");
    expect(hash.startsWith("scrypt$")).toBe(true);
  });

  it("produces a different hash each time (random salt)", async () => {
    const first = await hashPassword("same password");
    const second = await hashPassword("same password");

    expect(first).not.toBe(second);
    await expect(verifyPassword("same password", first)).resolves.toBe(true);
    await expect(verifyPassword("same password", second)).resolves.toBe(true);
  });

  it.each([
    "",
    "not-a-hash",
    "scrypt$16384$8$1$only-five-parts",
    "bcrypt$16384$8$1$c2FsdA$aGFzaA",
    "scrypt$16384$8$1$c2FsdA$",
  ])("rejects malformed stored hash %j", async (storedHash) => {
    await expect(verifyPassword("any password", storedHash)).resolves.toBe(
      false,
    );
  });

  it("rejects any password against the dummy hash", async () => {
    await expect(
      verifyPassword("correct horse battery staple", DUMMY_PASSWORD_HASH),
    ).resolves.toBe(false);
  });
});
