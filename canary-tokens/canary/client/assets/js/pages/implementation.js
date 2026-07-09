import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";

function init() {
  renderNavbar({ active: "implementation" });
  renderHero({
    title: "Implementation",
    subtitle: "Connect the UI to your backend later.",
    primaryCta: null
  });
}

init();

