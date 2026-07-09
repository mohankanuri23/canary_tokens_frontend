import { createEl } from "./dom.js";

function ShieldIcon({ className = "" } = {}) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("class", className);

  const p1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p1.setAttribute("d", "M12 2l8 4v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4z");
  svg.append(p1);

  const p2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p2.setAttribute("d", "M9 12l2 2 4-5");
  svg.append(p2);
  return svg;
}

const PAGES = {
  overview: "/",
  createToken: "/create-token",
  myTokens: "/my-tokens",
  alerts: "/alerts",
  analytics: "/analytics",
  howItWorks: "/how-it-works",
  implementation: "/implementation",
  caseStudies: "/case-studies",
  conclusion: "/conclusion"
};

export function renderNavbar({ active = "overview" } = {}) {
  const topbar = document.getElementById("topbar");
  if (!topbar) return;

  const inner = createEl("div", { className: "topbar__inner container" });

  const brand = createEl("div", { className: "brand" });
  const iconWrap = createEl("div", { className: "metric__icon", style: "width:42px;height:42px;" });
  iconWrap.style.border = "1px solid rgba(255,255,255,.14)";
  iconWrap.style.background = "rgba(255,255,255,.04)";
  iconWrap.style.display = "flex";
  iconWrap.style.alignItems = "center";
  iconWrap.style.justifyContent = "center";
  iconWrap.append(new ShieldIcon({}));

  const title = createEl("div", { className: "brand__title" });
  title.append(
    createEl("div", { className: "brand__name", textContent: "Canary Tokens" }),
    createEl("div", { className: "brand__tag", textContent: "Proactive Threat Detection" })
  );
  brand.append(iconWrap, title);

  const nav = createEl("nav", { className: "nav", "aria-label": "Primary" });
  const items = [
    { label: "Overview", key: "overview", href: PAGES.overview },
    { label: "How It Works", key: "howItWorks", href: PAGES.howItWorks },
    { label: "Implementation", key: "implementation", href: PAGES.implementation },
    { label: "Case Studies", key: "caseStudies", href: PAGES.caseStudies },
    { label: "Conclusion", key: "conclusion", href: PAGES.conclusion }
  ];
  for (const it of items) {
    const a = createEl("a", {
      className: `nav__link ${active === it.key ? "nav__link--active" : ""}`.trim(),
      href: it.href,
      textContent: it.label
    });
    nav.append(a);
  }
  const rightNav = createEl("div", { className: "topbar__right" });

  const pillActive = createEl("a", {
    className: `pill pill--primary ${active === "overview" ? "pill--active" : ""}`.trim(),
    href: PAGES.overview,
    textContent: "Live Demo"
  });

  const createToken = createEl("a", {
    className: `pill pill--primary ${active === "createToken" ? "pill--active" : ""}`.trim(),
    href: PAGES.createToken,
    textContent: "+ Create Token"
  });

  const myTokens = createEl("a", {
    className: `pill ${active === "myTokens" ? "pill--active" : ""}`.trim(),
    href: PAGES.myTokens,
    textContent: "My Tokens"
  });
  const alerts = createEl("a", {
    className: `pill ${active === "alerts" ? "pill--active" : ""}`.trim(),
    href: PAGES.alerts,
    textContent: "Alerts"
  });
  const analytics = createEl("a", {
    className: `pill ${active === "analytics" ? "pill--active" : ""}`.trim(),
    href: PAGES.analytics,
    textContent: "Analytics"
  });

  rightNav.append(pillActive, createToken, myTokens, alerts, analytics);
  inner.append(brand, nav, rightNav);
  topbar.innerHTML = "";
  topbar.append(inner);
}

