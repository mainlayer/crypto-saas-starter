import MainlayerSDK from "@mainlayer/sdk";

const mainlayer = new MainlayerSDK({
  apiKey: process.env.MAINLAYER_API_KEY!,
});

export interface BillingStatus {
  active: boolean;
  plan: string | null;
  trialEnd: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

export async function getBillingStatus(customerId: string): Promise<BillingStatus> {
  const result = await mainlayer.subscriptions.check({ customer: customerId });
  return {
    active: result.status === "active" || result.status === "trialing",
    plan: result.plan ?? null,
    trialEnd: result.trial_end ?? null,
    currentPeriodEnd: result.current_period_end ?? null,
    cancelAtPeriodEnd: result.cancel_at_period_end ?? false,
  };
}

export async function createBillingPortalUrl(customerId: string, returnUrl: string): Promise<string> {
  const session = await mainlayer.billingPortal.create({
    customer: customerId,
    return_url: returnUrl,
  });
  return session.url;
}

export async function createCheckoutSession(
  customerId: string,
  planId: string,
  successUrl: string,
  cancelUrl: string
): Promise<{ url: string }> {
  const session = await mainlayer.checkout.create({
    customer: customerId,
    plan: planId,
    success_url: successUrl,
    cancel_url: cancelUrl,
  });
  return { url: session.url };
}

export default mainlayer;
