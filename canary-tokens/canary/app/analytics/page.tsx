import React from "react";
import Topbar from "../components/Topbar";
import HeroHeader from "../components/HeroHeader";
import { MetricCards } from "../components/MetricCards";
import { computeDashboardData } from "../lib/tokenStore";

export default function AnalyticsPage() {
  const dashboardData = computeDashboardData();
  return (
    <div className="app-shell">
      <Topbar active="analytics" />
      <HeroHeader title="Analytics" subtitle="Token performance and trigger activity (demo)" ctaText={null} />

      <main className="page">
        <section className="container" aria-label="Analytics">
          <MetricCards metrics={dashboardData.metrics} />

          <div className="dashboard" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="card">
              <div className="card__header">
                <h3>Activity Trend</h3>
                <a className="link" href="/">
                  Last 30 days
                </a>
              </div>
              <div style={{ padding: 16 }}>
                <div className="chartPlaceholder" aria-hidden="true" />
              </div>
            </div>

            <div className="card">
              <div className="card__header">
                <h3>Top Targets</h3>
                <a className="link" href="/">
                  View breakdown
                </a>
              </div>
              <div style={{ padding: 16 }}>
                <div className="chartPlaceholder chartPlaceholder--bars" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">Canary Tokens Demo</div>
      </footer>
    </div>
  );
}

