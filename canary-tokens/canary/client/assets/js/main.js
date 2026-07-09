import { dashboardData } from "./data/dashboardData.js";
import { renderNavbar } from "./components/navbar.js";
import { renderHero } from "./components/hero.js";
import { renderMetricCards } from "./components/metricCards.js";
import { renderRecentAlerts } from "./components/recentAlerts.js";
import { renderQuickActions } from "./components/quickActions.js";
import { initModals } from "./components/modals.js";

function normalizeDashboardData(raw) {
  if (!raw) return dashboardData;

  // If backend already returns the same structure, keep it.
  if (raw.hero && raw.metrics && raw.recentAlerts) return raw;

  // Fallback mapping for potential backend naming differences.
  return {
    navActive: raw.navActive ?? dashboardData.navActive,
    hero: raw.hero ?? dashboardData.hero,
    metrics: raw.metrics ?? dashboardData.metrics,
    recentAlerts: raw.recentAlerts ?? dashboardData.recentAlerts
  };
}

async function loadDashboardFromApi() {
  try {
    const res = await fetch("/api/dashboard", { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return normalizeDashboardData(json);
  } catch {
    return normalizeDashboardData(null);
  }
}

async function init() {
  const data = await loadDashboardFromApi();

  const modals = initModals({
    onCreateToken: () => {
      // You can later connect this to your backend token creation API.
      // For now we just close the modal from inside the modal handler.
    },
    onManageTokens: () => {
      // Replace with navigation or API call later.
    }
  });

  renderNavbar({
    active: data.navActive,
    onCreateToken: () => modals.openCreate?.()
  });

  renderHero({
    title: data.hero.title,
    subtitle: data.hero.subtitle,
    primaryCta: data.hero.primaryCta,
    onPrimaryCta: () => modals.openCreate?.()
  });

  renderMetricCards(data.metrics);
  renderRecentAlerts(data.recentAlerts);

  renderQuickActions({
    onCreateToken: () => modals.openCreate?.(),
    onManageTokens: () => modals.openManage?.()
  });
}

init();

