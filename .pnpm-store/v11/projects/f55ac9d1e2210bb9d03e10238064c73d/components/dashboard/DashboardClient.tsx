"use client";

import { useEffect, useState } from "react";

import { AppShell } from "@/components/dashboard/AppShell";
import { OverviewCard } from "@/components/dashboard/OverviewCard";
import { AnalyticsSection } from "@/components/analytics/AnalyticsSection";
import { RewardsWorkspace } from "@/components/rewards/RewardsWorkspace";
import { TransactionsWorkspace } from "@/components/transactions/TransactionsWorkspace";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

export function DashboardClient() {
  const [coinBalance, setCoinBalance] = useState<number | null>(null);
  const [balanceError, setBalanceError] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    api.getBalance().then(({ coin_balance }) => { setCoinBalance(coin_balance); setBalanceError(false); }).catch(() => setBalanceError(true));
  }, []);

  return (
    <AppShell balanceError={balanceError} coinBalance={coinBalance}>
      <div className="page" id="dashboard">
        <section className="hero">
          <div><p className="eyebrow">YOUR FINANCIAL PULSE</p><h1>Good morning, Varun Doongar.</h1><p className="hero__copy">See every payment, understand where your money goes, and turn everyday spending into rewards.</p></div>
          <Button onClick={() => document.getElementById("rewards")?.scrollIntoView({ behavior: "smooth" })} type="button" variant="secondary">View rewards <span aria-hidden="true">→</span></Button>
        </section>
        <section className="overview-grid" aria-label="Account overview">
          <OverviewCard label="Total spending" value="Explore below" detail="Across all transactions" accent="blue" />
          <OverviewCard label="Successful payments" value="Filterable" detail="Completed transactions" accent="green" />
          <OverviewCard label="Transactions" value="10,000" detail="Available to explore" accent="violet" />
          <OverviewCard label="Reward coins" value={balanceError ? "Unavailable" : coinBalance === null ? "Loading" : coinBalance.toLocaleString("en-IN")} detail="Ready to redeem" accent="orange" />
        </section>
        <AnalyticsSection activeCategory={categoryFilter} onCategorySelect={setCategoryFilter} />
        <section className="dashboard-grid" aria-label="Dashboard workspace"><TransactionsWorkspace categoryFilter={categoryFilter} onCategoryFilterChange={setCategoryFilter} /><div className="dashboard-grid__side"><RewardsWorkspace balance={coinBalance} balanceError={balanceError} onBalanceChange={(balance) => { setCoinBalance(balance); setBalanceError(false); }} /></div></section>
      </div>
    </AppShell>
  );
}
