import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";
import { createEl } from "../components/dom.js";

function init() {
  renderNavbar({ active: "myTokens" });
  renderHero({
    title: "My Tokens",
    subtitle: "Manage deployed canaries (frontend demo).",
    primaryCta: null
  });

  const root = document.getElementById("tokensList");
  if (!root) return;

  const tokens = [
    { name: "db-prod-watch", status: "Active", tone: "rgba(38,208,124,.18)", border: "rgba(38,208,124,.45)" },
    { name: "web-admin-probe", status: "Active", tone: "rgba(38,208,124,.18)", border: "rgba(38,208,124,.45)" },
    { name: "ftp-credential-sink", status: "Deployed", tone: "rgba(43,123,255,.14)", border: "rgba(43,123,255,.45)" }
  ];

  root.innerHTML = "";
  for (const t of tokens) {
    const row = createEl("div", {
      style: `padding:12px 12px;border-radius:14px;border:1px solid ${t.border};background:${t.tone};display:flex;align-items:center;justify-content:space-between;gap:12px;`
    });

    const left = createEl("div");
    left.append(
      createEl("div", { style: "font-weight:900;color:var(--text);", textContent: t.name }),
      createEl("div", { style: "font-size:12px;color:rgba(232,238,252,.7);margin-top:4px;", textContent: t.status })
    );

    const actions = createEl("div", { style: "display:flex;gap:10px;align-items:center;" });
    const view = createEl("a", { className: "link", href: "/", textContent: "View" });
    const edit = createEl("a", { className: "link", href: "/create-token", textContent: "Edit" });
    actions.append(view, edit);

    row.append(left, actions);
    root.append(row);
  }
}

init();

