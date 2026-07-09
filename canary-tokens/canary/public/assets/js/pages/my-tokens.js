import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";
import { createEl } from "../components/dom.js";

async function loadTokens() {
  const res = await fetch("/api/tokens", { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

function toneFor(active) {
  if (active) {
    return { tone: "rgba(38,208,124,.18)", border: "rgba(38,208,124,.45)", status: "Active" };
  }
  return { tone: "rgba(43,123,255,.14)", border: "rgba(43,123,255,.45)", status: "Inactive" };
}

function init() {
  renderNavbar({ active: "myTokens" });
  renderHero({
    title: "My Tokens",
    subtitle: "Manage deployed canaries.",
    primaryCta: null
  });

  const root = document.getElementById("tokensList");
  if (!root) return;

  async function render() {
    root.innerHTML = "";
    try {
      const tokens = await loadTokens();
      if (!Array.isArray(tokens) || tokens.length === 0) {
        root.append(
          createEl("div", { style: "color:rgba(232,238,252,.7);", textContent: "No tokens yet. Create one to get started." })
        );
        return;
      }

      for (const t of tokens) {
        const tone = toneFor(Boolean(t.active));
        const row = createEl("div", {
          style: `padding:12px 12px;border-radius:14px;border:1px solid ${tone.border};background:${tone.tone};display:flex;align-items:center;justify-content:space-between;gap:12px;`
        });

        const left = createEl("div");
        left.append(
          createEl("div", { style: "font-weight:900;color:var(--text);", textContent: t.name }),
          createEl("div", { style: "font-size:12px;color:rgba(232,238,252,.7);margin-top:4px;", textContent: `${tone.status} • ${t.kind}` })
        );

        const actions = createEl("div", { style: "display:flex;gap:10px;align-items:center;" });
        const view = createEl("a", { className: "link", href: `/api/tokens/${t.id}`, textContent: "Details" });
        const createMore = createEl("a", { className: "link", href: "/create-token", textContent: "Create" });
        actions.append(view, createMore);

        row.append(left, actions);
        root.append(row);
      }
    } catch (e) {
      root.append(
        createEl("div", { style: "color:rgba(232,238,252,.7);", textContent: `Failed to load tokens: ${e?.message || "Unknown error"}` })
      );
    }
  }

  render();
}

init();

