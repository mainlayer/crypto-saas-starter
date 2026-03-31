import { NextRequest, NextResponse } from "next/server";
import { authenticateWallet, getChallenge, verifySession } from "@/lib/wallet-auth";

/**
 * GET /api/auth?wallet=0x...
 * Returns a challenge string for the wallet to sign.
 */
export async function GET(request: NextRequest) {
  const wallet = request.nextUrl.searchParams.get("wallet");
  if (!wallet) {
    return NextResponse.json({ error: "wallet required" }, { status: 400 });
  }
  const challenge = getChallenge(wallet);
  return NextResponse.json({ challenge });
}

/**
 * POST /api/auth
 * Body: { wallet, signature, challenge }
 * Returns a JWT session token on success.
 */
export async function POST(request: NextRequest) {
  let body: { wallet?: string; signature?: string; challenge?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { wallet, signature, challenge } = body;
  if (!wallet || !signature || !challenge) {
    return NextResponse.json({ error: "wallet, signature, and challenge required" }, { status: 400 });
  }

  try {
    const { token } = await authenticateWallet(wallet, signature, challenge);
    const response = NextResponse.json({ success: true });
    response.cookies.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
    });
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication failed" },
      { status: 401 }
    );
  }
}
