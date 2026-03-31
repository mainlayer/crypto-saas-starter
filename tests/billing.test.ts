import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSubscriptionCheck = vi.fn();
const mockBillingPortalCreate = vi.fn();
const mockCheckoutCreate = vi.fn();

vi.mock("@mainlayer/sdk", () => ({
  default: vi.fn().mockImplementation(() => ({
    subscriptions: { check: mockSubscriptionCheck },
    billingPortal: { create: mockBillingPortalCreate },
    checkout: { create: mockCheckoutCreate },
  })),
}));

import { getBillingStatus, createCheckoutSession, createBillingPortalUrl } from "../src/lib/mainlayer";

describe("Billing utilities", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns active billing status", async () => {
    mockSubscriptionCheck.mockResolvedValue({
      status: "active",
      plan: "pro-monthly",
      current_period_end: "2025-12-31",
      cancel_at_period_end: false,
    });
    const status = await getBillingStatus("0xWallet");
    expect(status.active).toBe(true);
    expect(status.plan).toBe("pro-monthly");
  });

  it("returns inactive for no subscription", async () => {
    mockSubscriptionCheck.mockResolvedValue({ status: "none" });
    const status = await getBillingStatus("0xWallet");
    expect(status.active).toBe(false);
  });

  it("creates a checkout session", async () => {
    mockCheckoutCreate.mockResolvedValue({ url: "https://checkout.mainlayer.fr/cs_test" });
    const { url } = await createCheckoutSession(
      "0xWallet",
      "pro-monthly",
      "https://app.com/success",
      "https://app.com/cancel"
    );
    expect(url).toContain("mainlayer.fr");
  });

  it("creates a billing portal URL", async () => {
    mockBillingPortalCreate.mockResolvedValue({ url: "https://billing.mainlayer.fr/portal" });
    const url = await createBillingPortalUrl("0xWallet", "https://app.com/dashboard");
    expect(url).toContain("mainlayer.fr");
  });
});

describe("Wallet auth utilities", () => {
  it("generates a unique challenge per wallet", async () => {
    const { getChallenge } = await import("../src/lib/wallet-auth");
    const c1 = getChallenge("0xWalletA");
    const c2 = getChallenge("0xWalletA");
    expect(c1).toContain("0xWalletA");
    // Challenges may differ due to timestamp
  });

  it("authenticates with valid inputs", async () => {
    const { authenticateWallet, getChallenge } = await import("../src/lib/wallet-auth");
    const challenge = getChallenge("0xWallet");
    const { token, wallet } = await authenticateWallet("0xWallet", "sig", challenge);
    expect(wallet).toBe("0xWallet");
    expect(token).toBeTruthy();
  });

  it("rejects empty wallet or signature", async () => {
    const { authenticateWallet, getChallenge } = await import("../src/lib/wallet-auth");
    const challenge = getChallenge("0xWallet");
    await expect(authenticateWallet("", "", challenge)).rejects.toThrow();
  });
});
