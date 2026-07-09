import { loadDashboardFromApi } from "./api.js";
import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";
import { renderMetricCards } from "../components/metricCards.js";
import { renderRecentAlerts } from "../components/recentAlerts.js";
import { renderQuickActions } from "../components/quickActions.js";

function go(path) {
  window.location.href = path;
}

async function init() {
  const data = await loadDashboardFromApi();

  renderNavbar({ active: "overview" });

  renderHero({
    title: data.hero.title,
    subtitle: data.hero.subtitle,
    primaryCta: data.hero.primaryCta,
    onPrimaryCta: () => go("/create-token")
  });

  renderMetricCards(data.metrics);
  renderRecentAlerts(data.recentAlerts);

  renderQuickActions({
    onCreateToken: () => go("/create-token"),
    onManageTokens: () => go("/my-tokens")
  });
}

init();

