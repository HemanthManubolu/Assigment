import type { ReactNode } from "react";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";

type AppShellProps = { children: ReactNode; coinBalance: number | null; balanceError: boolean };

export function AppShell({ children, coinBalance, balanceError }: AppShellProps) {
  const [activeSection, setActiveSection] = useState("dashboard");
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__inner">
          <Logo />
          <nav aria-label="Primary navigation" className="nav-links">
            <a
  className={`nav-links__item ${
    activeSection === "dashboard" ? "nav-links__item--active" : ""
  }`}
  href="#dashboard"
  onClick={() => setActiveSection("dashboard")}
>
  Overview
</a>

<a
  className={`nav-links__item ${
    activeSection === "transactions" ? "nav-links__item--active" : ""
  }`}
  href="#transactions"
  onClick={() => setActiveSection("transactions")}
>
  Transactions
</a>

<a
  className={`nav-links__item ${
    activeSection === "rewards" ? "nav-links__item--active" : ""
  }`}
  href="#rewards"
  onClick={() => setActiveSection("rewards")}
>
  Rewards
</a>
          </nav>
          <div className="topbar__actions">
            <div className={`balance-pill${balanceError ? " balance-pill--error" : ""}`} aria-label={balanceError ? "Coin balance unavailable" : coinBalance === null ? "Current coin balance loading" : `${coinBalance.toLocaleString("en-IN")} reward coins`}>
              <span className="coin-icon" aria-hidden="true">✦</span>
              {balanceError ? <span>Unavailable</span> : coinBalance === null ? <span className="skeleton-text skeleton-text--balance" /> : <span>{coinBalance.toLocaleString("en-IN")} coins</span>}
            </div>
            <button className="avatar" type="button" aria-label="Open account menu">VD</button>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
