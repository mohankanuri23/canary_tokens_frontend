import { renderNavbar } from "../components/navbar.js";
import { renderHero } from "../components/hero.js";
import { dashboardData } from "../data/dashboardData.js";
import { createEl } from "../components/dom.js";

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
    subtitle: "Latest detections and token triggers (frontend demo).",
    primaryCta: null
  });

  const root = document.getElementById("alertsList");
  if (!root) return;

  // Placeholder dataset. Replace with your backend alerts endpoint later.
  const alerts = [
    ...dashboardData.recentAlerts,
    {
      severity: "CRITICAL",
      tagClass: "tag--critical",
      title: "Secret Exfiltration Attempt",
      description: "Suspicious outbound traffic attempted to reach an untrusted endpoint.",
      source: "IP: 203.0.113.77",
      timestamp: "3/19/2026, 2:25:11 PM",
      meta: "Quarantined"
    },
    {
      severity: "INFO",
      tagClass: "tag--info",
      title: "Background Probe",
      description: "Low-signal probing activity detected. No credential access granted.",
      source: "Host: db-standby-1",
      timestamp: "3/19/2026, 2:27:44 PM",
      meta: "Observed"
    }
  ];

  renderAlertRows(root, alerts);
}

init();

