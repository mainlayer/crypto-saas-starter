/**
 * Example: authenticate a wallet and check billing status.
 *
 *   MAINLAYER_API_KEY=ml_... JWT_SECRET=... npx ts-node examples/basic-setup.ts
 */

import { authenticateWallet, getChallenge } from "../src/lib/wallet-auth";
import { getBillingStatus } from "../src/lib/mainlayer";

async function main() {
  const wallet = process.env.DEMO_WALLET ?? "0xDemoWallet";

  // 1. Generate challenge
  const challenge = getChallenge(wallet);
  console.log("Challenge:", challenge);

  // 2. Authenticate (demo: use a placeholder signature)
  const { token } = await authenticateWallet(wallet, "demo-sig", challenge);
  console.log("Session token issued:", token.slice(0, 20) + "…");

  // 3. Check billing
  const billing = await getBillingStatus(wallet);
  console.log("Billing active:", billing.active);
  console.log("Plan:", billing.plan);
}

main().catch(console.error);
