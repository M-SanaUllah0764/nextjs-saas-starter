import { afterEach, describe, expect, it, vi } from "vitest";

import { getPlanIdForPriceId, hasActiveAccess } from "./access";

describe("hasActiveAccess", () => {
  it.each(["active", "trialing", "past_due"] as const)(
    "grants access for %s subscriptions",
    (status) => {
      expect(hasActiveAccess({ status })).toBe(true);
    },
  );

  it.each([
    "canceled",
    "unpaid",
    "incomplete",
    "incomplete_expired",
    "paused",
  ] as const)("denies access for %s subscriptions", (status) => {
    expect(hasActiveAccess({ status })).toBe(false);
  });

  it("denies access when there is no subscription", () => {
    expect(hasActiveAccess(null)).toBe(false);
  });
});

describe("getPlanIdForPriceId", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("maps a configured Price ID back to its plan", () => {
    vi.stubEnv("STRIPE_PRICE_STARTER", "price_starter_123");
    vi.stubEnv("STRIPE_PRICE_PRO", "price_pro_456");

    expect(getPlanIdForPriceId("price_starter_123")).toBe("starter");
    expect(getPlanIdForPriceId("price_pro_456")).toBe("pro");
  });

  it("ignores surrounding whitespace in the configured Price ID", () => {
    vi.stubEnv("STRIPE_PRICE_PRO", "  price_pro_456  ");

    expect(getPlanIdForPriceId("price_pro_456")).toBe("pro");
  });

  it("returns null for a price that is not in the catalogue", () => {
    vi.stubEnv("STRIPE_PRICE_STARTER", "price_starter_123");
    vi.stubEnv("STRIPE_PRICE_PRO", "price_pro_456");

    expect(getPlanIdForPriceId("price_retired_789")).toBeNull();
  });

  it("returns null when no prices are configured", () => {
    vi.stubEnv("STRIPE_PRICE_STARTER", "");
    vi.stubEnv("STRIPE_PRICE_PRO", "");

    expect(getPlanIdForPriceId("price_starter_123")).toBeNull();
  });
});
