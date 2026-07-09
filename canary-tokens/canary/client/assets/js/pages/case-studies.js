import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";

function init() {
  renderNavbar({ active: "caseStudies" });
  renderHero({
    title: "Case Studies",
    subtitle: "Real-world patterns for proactive detection.",
    primaryCta: null
  });
}

init();

