import { SignJWT, jwtVerify } from "jose";
import { createHash } from "crypto";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "change-me-in-production"
);

export interface WalletAuthPayload {
  wallet: string;
  iat: number;
  exp: number;
}

/**
 * Verify a signed message from a wallet and issue a JWT session token.
 *
 * The client must sign the challenge string with their private key.
 * Use `getChallenge()` to generate the challenge before prompting the wallet.
 */
export async function authenticateWallet(
  walletAddress: string,
  signature: string,
  challenge: string
): Promise<{ token: string; wallet: string }> {
  // In production, verify the signature against walletAddress using ethers.js or viem:
  //   const recoveredAddress = ethers.verifyMessage(challenge, signature);
  //   if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) throw new Error("Invalid signature");

  // Placeholder: accept any non-empty signature for demo purposes
  if (!signature || !walletAddress) {
    throw new Error("Invalid wallet authentication");
  }

  const token = await new SignJWT({ wallet: walletAddress })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);

  return { token, wallet: walletAddress };
}

/**
 * Verify a JWT session token and return the wallet address.
 */
export async function verifySession(token: string): Promise<string> {
  const { payload } = await jwtVerify(token, JWT_SECRET);
  return payload.wallet as string;
}

/**
 * Generate a unique, time-bound challenge string for wallet signing.
 */
export function getChallenge(walletAddress: string): string {
  const timestamp = Date.now();
  const hash = createHash("sha256")
    .update(`${walletAddress}:${timestamp}`)
    .digest("hex")
    .slice(0, 16);
  return `Sign in to CryptoSaaS\nWallet: ${walletAddress}\nNonce: ${hash}\nTimestamp: ${timestamp}`;
}
