import Topbar from "../components/Topbar";
import HeroHeader from "../components/HeroHeader";
import RecentAlertsCard from "../components/RecentAlertsCard";
import { getAllAlerts } from "../lib/tokenStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AlertsPage() {
  const alerts = getAllAlerts().map((a) => ({
    severity: a.severity,
    tagClass: a.tagClass,
    title: a.title,
    description: a.description,
    source: a.source,
    timestamp: new Date(a.timestamp).toLocaleString(),
    meta: a.meta
  }));
  return (
    <div className="app-shell">
      <Topbar active="alerts" />

      <HeroHeader title="Alerts" subtitle="Latest detections and token triggers (demo)" ctaText={null} />

      <main className="page">
        <section className="container" aria-label="Alerts list">
          <RecentAlertsCard alerts={alerts} />
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">Canary Tokens Demo</div>
      </footer>
    </div>
  );
}

