import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";

function init() {
  renderNavbar({ active: "conclusion" });
  renderHero({
    title: "Conclusion",
    subtitle: "A proactive layer for detection and response.",
    primaryCta: null
  });
}

init();

