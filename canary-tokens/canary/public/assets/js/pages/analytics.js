import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";
import { renderMetricCards } from "../components/metricCards.js";
import { dashboardData } from "../data/dashboardData.js";

function init() {
  renderNavbar({ active: "analytics" });
  renderHero({
    title: "Analytics",
    subtitle: "Token performance and trigger activity (frontend demo).",
    primaryCta: null
  });

  renderMetricCards(dashboardData.metrics);
}

init();

