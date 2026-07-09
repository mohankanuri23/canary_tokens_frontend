import Topbar from "./components/Topbar";
import HeroHeader from "./components/HeroHeader";
import { MetricCards } from "./components/MetricCards";
import RecentAlertsCard from "./components/RecentAlertsCard";
import QuickActionsCard from "./components/QuickActionsCard";
import { computeDashboardData } from "./lib/tokenStore";

export default function Page() {
  const dashboardData = computeDashboardData();
  return (
    <div className="app-shell">
      <Topbar active="overview" />

      <HeroHeader
        title={dashboardData.hero.title}
        subtitle={dashboardData.hero.subtitle}
        ctaText={dashboardData.hero.primaryCta}
        ctaHref="/create-token"
      />

      <main className="page">
        <section className="dashboard" aria-label="Live dashboard">
          <div className="dashboard-left">
            <MetricCards metrics={dashboardData.metrics} />
            <RecentAlertsCard alerts={dashboardData.recentAlerts} />
          </div>

          <QuickActionsCard />
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">Canary Tokens Demo Dashboard</div>
      </footer>
    </div>
  );
}

