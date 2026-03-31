"use client";

import React, { useEffect, useState } from "react";

interface BillingStatus {
  active: boolean;
  plan: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

export default function DashboardPage() {
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/billing")
      .then((r) => r.json())
      .then(setBilling)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async () => {
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "checkout", planId: "pro-monthly" }),
    });
    const { url } = await res.json();
    window.location.href = url;
  };

  const handleManage = async () => {
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "portal" }),
    });
    const { url } = await res.json();
    window.location.href = url;
  };

  if (loading) return <div>Loading…</div>;

  return (
    <main className="dashboard">
      <h1>Dashboard</h1>

      <section className="billing-status">
        <h2>Subscription</h2>
        {billing?.active ? (
          <div>
            <p>Plan: <strong>{billing.plan ?? "Pro"}</strong></p>
            <p>Renews: {billing.currentPeriodEnd}</p>
            {billing.cancelAtPeriodEnd && <p>Cancels at period end</p>}
            <button onClick={handleManage}>Manage Billing</button>
          </div>
        ) : (
          <div>
            <p>You don't have an active subscription.</p>
            <button onClick={handleUpgrade}>Upgrade to Pro</button>
          </div>
        )}
      </section>
    </main>
  );
}
