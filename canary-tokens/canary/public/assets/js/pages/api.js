import { dashboardData } from "../data/dashboardData.js";

function normalizeDashboardData(raw) {
  if (!raw) return dashboardData;
  if (raw.hero && raw.metrics && raw.recentAlerts) return raw;
  return {
    navActive: raw.navActive ?? dashboardData.navActive,
    hero: raw.hero ?? dashboardData.hero,
    metrics: raw.metrics ?? dashboardData.metrics,
    recentAlerts: raw.recentAlerts ?? dashboardData.recentAlerts
  };
}

export async function loadDashboardFromApi() {
  try {
    const res = await fetch("/api/dashboard", { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return normalizeDashboardData(json);
  } catch {
    return normalizeDashboardData(null);
  }
}

