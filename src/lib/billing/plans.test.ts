import { afterEach, describe, expect, it, vi } from "vitest";

import { getPlan, getPlanPriceId } from "./plans";

describe("getPlan", () => {
  it("returns the plan for a known id", () => {
    expect(getPlan("pro")?.name).toBe("Pro");
    expect(getPlan("starter")?.name).toBe("Starter");
  });

  it("returns null for an unknown id", () => {
    expect(getPlan("enterprise")).toBeNull();
    expect(getPlan("")).toBeNull();
  });
});

describe("getPlanPriceId", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the configured Price ID for a plan", () => {
    vi.stubEnv("STRIPE_PRICE_PRO", "price_pro_456");

    expect(getPlanPriceId("pro")).toBe("price_pro_456");
  });

  it("trims whitespace from the configured Price ID", () => {
    vi.stubEnv("STRIPE_PRICE_STARTER", "  price_starter_123\n");

    expect(getPlanPriceId("starter")).toBe("price_starter_123");
  });

  it("returns null when the plan is not configured", () => {
    vi.stubEnv("STRIPE_PRICE_PRO", "");

    expect(getPlanPriceId("pro")).toBeNull();
  });

  it("returns null for a whitespace-only Price ID", () => {
    vi.stubEnv("STRIPE_PRICE_PRO", "   ");

    expect(getPlanPriceId("pro")).toBeNull();
  });
});
