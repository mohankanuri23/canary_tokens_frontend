import React from "react";

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 4v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4z" />
      <path d="M9 12l2 2 4-5" />
    </svg>
  );
}

export type TopbarActiveKey =
  | "overview"
  | "createToken"
  | "myTokens"
  | "alerts"
  | "analytics";

export default function Topbar({ active }: { active: TopbarActiveKey }) {
  return (
    <header id="topbar" className="topbar" aria-label="Top navigation">
      <div className="topbar__inner container">
        <div className="brand">
          <div className="metric__icon" style={{ width: 42, height: 42, border: "1px solid rgba(255,255,255,.14)", background: "rgba(255,255,255,.04)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldIcon />
          </div>
          <div className="brand__title">
            <div className="brand__name">Canary Tokens</div>
            <div className="brand__tag">Proactive Threat Detection</div>
          </div>
        </div>

        <nav className="nav" aria-label="Primary" />

        <div className="topbar__right">
          <a className={`pill pill--primary ${active === "createToken" ? "pill--active" : ""}`.trim()} href="/create-token">
            + Create Token
          </a>
          <a className={`pill ${active === "myTokens" ? "pill--active" : ""}`.trim()} href="/my-tokens">
            My Tokens
          </a>
          <a className={`pill ${active === "alerts" ? "pill--active" : ""}`.trim()} href="/alerts">
            Alerts
          </a>
          <a className={`pill ${active === "analytics" ? "pill--active" : ""}`.trim()} href="/analytics">
            Analytics
          </a>
        </div>
      </div>
    </header>
  );
}

