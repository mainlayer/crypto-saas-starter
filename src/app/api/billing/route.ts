import { NextRequest, NextResponse } from "next/server";
import { getBillingStatus, createCheckoutSession, createBillingPortalUrl } from "@/lib/mainlayer";
import { verifySession } from "@/lib/wallet-auth";

async function getWalletFromRequest(request: NextRequest): Promise<string | null> {
  const sessionCookie = request.cookies.get("session");
  if (!sessionCookie) return null;
  try {
    return await verifySession(sessionCookie.value);
  } catch {
    return null;
  }
}

/**
 * GET /api/billing
 * Returns current billing status for the authenticated wallet.
 */
export async function GET(request: NextRequest) {
  const wallet = await getWalletFromRequest(request);
  if (!wallet) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const billing = await getBillingStatus(wallet);
  return NextResponse.json(billing);
}

/**
 * POST /api/billing
 * Body: { action: "checkout" | "portal", planId? }
 * Creates a checkout or billing portal session.
 */
export async function POST(request: NextRequest) {
  const wallet = await getWalletFromRequest(request);
  if (!wallet) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json() as { action: string; planId?: string };
  const origin = request.headers.get("origin") ?? "https://yourapp.com";

  if (body.action === "checkout") {
    const { url } = await createCheckoutSession(
      wallet,
      body.planId ?? "pro-monthly",
      `${origin}/dashboard?subscribed=true`,
      `${origin}/dashboard`
    );
    return NextResponse.json({ url });
  }

  if (body.action === "portal") {
    const url = await createBillingPortalUrl(wallet, `${origin}/dashboard`);
    return NextResponse.json({ url });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
