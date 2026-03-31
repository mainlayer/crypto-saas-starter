import React from "react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="landing">
      <section className="hero">
        <h1>CryptoSaaS Starter</h1>
        <p>The fastest way to build a subscription product for crypto-native users.</p>
        <p>Wallet-based login. Mainlayer billing. Zero friction.</p>
        <Link href="/dashboard">
          <button>Get Started</button>
        </Link>
      </section>

      <section className="features">
        <div className="feature">
          <h3>Wallet Login</h3>
          <p>Sign in with any wallet — no email or password required.</p>
        </div>
        <div className="feature">
          <h3>Mainlayer Billing</h3>
          <p>Subscriptions managed via Mainlayer payments, with a hosted checkout and billing portal.</p>
        </div>
        <div className="feature">
          <h3>Instant Access</h3>
          <p>Premium features unlock automatically on subscription activation.</p>
        </div>
      </section>
    </main>
  );
}
