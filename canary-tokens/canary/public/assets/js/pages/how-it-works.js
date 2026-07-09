import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";

function init() {
  renderNavbar({ active: "howItWorks" });
  renderHero({
    title: "How It Works",
    subtitle: "From token deployment to early detection.",
    primaryCta: null
  });
}

init();

