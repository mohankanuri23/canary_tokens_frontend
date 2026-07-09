import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";
import { createEl } from "../components/dom.js";

async function loadAlerts() {
  const res = await fetch("/api/alerts", { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

function tagClassFor(sev) {
  if (sev === "CRITICAL") return "tag--critical";
  if (sev === "WARNING") return "tag--warning";
  return "tag--info";
}

function formatTs(ts) {
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return "";
  }
}

function SeverityIcon({ kind }) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");

  if (kind === "CRITICAL") {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M12 9v4");
    svg.append(p);
    const p2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p2.setAttribute("d", "M12 17h.01");
    svg.append(p2);
    const tri = document.createElementNS("http://www.w3.org/2000/svg", "path");
    tri.setAttribute("d", "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z");
    svg.append(tri);
  } else if (kind === "WARNING") {
    const tri = document.createElementNS("http://www.w3.org/2000/svg", "path");
    tri.setAttribute("d", "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z");
    svg.append(tri);
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M12 9v4");
    svg.append(p);
    const p2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p2.setAttribute("d", "M12 17h.01");
    svg.append(p2);
  } else {
    const circ = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circ.setAttribute("cx", "12");
    circ.setAttribute("cy", "12");
    circ.setAttribute("r", "10");
    svg.append(circ);
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M12 16v-4");
    svg.append(p);
    const p2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p2.setAttribute("d", "M12 8h.01");
    svg.append(p2);
  }
  return svg;
}

function renderAlertRows(root, alerts) {
  root.innerHTML = "";
  for (const a of alerts) {
    const row = createEl("div", { className: "alertRow" });
    const tagCol = createEl("div", { style: "display:flex;gap:10px;align-items:center;" });

    const iconWrap = createEl("div", { style: "width:22px;height:22px;display:flex;align-items:center;justify-content:center;opacity:.95;" });
    iconWrap.append(SeverityIcon({ kind: a.severity }));

    const tag = createEl("div", {
      className: `alertTag ${a.tagClass || ""}`,
      textContent: a.severity
    });
    tagCol.append(iconWrap, tag);

    const content = createEl("div");
    content.append(
      createEl("div", { className: "alertTitle", textContent: a.title }),
      createEl("p", { className: "alertDesc", textContent: a.description })
    );

    const meta = createEl("div", { className: "alertMeta" });
    meta.append(
      createEl("div", { className: "metaPill", textContent: a.source || "" }),
      createEl("div", { textContent: a.timestamp || "", style: "color:rgba(232,238,252,.62);" }),
      createEl("div", { className: "metaPill", textContent: a.meta || "" })
    );

    row.append(tagCol, content, meta);
    root.append(row);
  }
}

function init() {
  renderNavbar({ active: "alerts" });
  renderHero({
    title: "Alerts",
    subtitle: "Latest detections and token triggers.",
    primaryCta: null
  });

  const root = document.getElementById("alertsList");
  if (!root) return;

  async function render() {
    root.innerHTML = "";
    try {
      const rows = await loadAlerts();
      const alerts = (Array.isArray(rows) ? rows : []).map((a) => ({
        severity: a.severity,
        tagClass: tagClassFor(a.severity),
        title: a.title,
        description: a.description || "",
        source: a.source || "",
        timestamp: formatTs(a.createdAt),
        meta: a.meta || (a.token?.name ? `Token: ${a.token.name}` : "")
      }));

      if (alerts.length === 0) {
        root.append(
          createEl("div", { style: "color:rgba(232,238,252,.7);", textContent: "No alerts yet. Trigger a token URL to generate one." })
        );
        return;
      }

      renderAlertRows(root, alerts);
    } catch (e) {
      root.append(
        createEl("div", { style: "color:rgba(232,238,252,.7);", textContent: `Failed to load alerts: ${e?.message || "Unknown error"}` })
      );
    }
  }

  render();
}

init();

