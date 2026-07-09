import { createEl } from "./dom.js";

function iconSvg(kind) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");

  const add = (d) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    svg.append(p);
  };

  if (kind === "tokens") {
    add("M12 2l8 4v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4z");
    add("M9 12l2 2 4-5");
  } else if (kind === "active") {
    add("M4 18V6");
    add("M4 18h16");
    add("M8 14l2-2 2 2 4-6");
  } else if (kind === "triggered") {
    add("M12 9v4");
    add("M12 17h.01");
    add("M10.29 3.86l-8.17 14.14A2 2 0 0 0 3.82 21h16.36a2 2 0 0 0 1.7-3L13.71 3.86a2 2 0 0 0-3.42 0z");
  } else {
    // alerts
    add("M12 22c1.1 0 2-.9 2-2H10c0 1.1.9 2 2 2z");
    add("M18 16v-5a6 6 0 1 0-12 0v5l-2 2v1h16v-1l-2-2z");
  }

  return svg;
}

function metricIcon(kind, className) {
  const wrap = createEl("div", { className: "metric__icon", "aria-hidden": "true" });
  wrap.append(iconSvg(kind));
  wrap.classList.add(className);
  return wrap;
}

export function renderMetricCards(metrics = {}) {
  const root = document.getElementById("metricCards");
  if (!root) return;
  root.innerHTML = "";

  const cards = [
    {
      variant: "metric--green",
      iconKind: "tokens",
      value: metrics.totalTokens ?? 0,
      label: "Total Tokens"
    },
    {
      variant: "metric--blue",
      iconKind: "active",
      value: metrics.activeTokens ?? 0,
      label: "Active Tokens"
    },
    {
      variant: "metric--red",
      iconKind: "triggered",
      value: metrics.triggeredTokens ?? 0,
      label: "Triggered Tokens"
    },
    {
      variant: "metric--amber",
      iconKind: "alerts",
      value: metrics.totalAlerts ?? 0,
      label: "Total Alerts"
    }
  ];

  for (const c of cards) {
    const card = createEl("div", { className: `metric ${c.variant}` });
    const top = createEl("div", { className: "metric__top" });
    const icon = createEl("div", { className: "metric__icon" });
    icon.append(iconSvg(c.iconKind));
    const valueWrap = createEl("div");
    valueWrap.append(
      createEl("div", { className: "metric__value", textContent: String(c.value) }),
      createEl("div", { className: "metric__label", textContent: c.label })
    );
    top.append(icon, valueWrap);

    // Small helper line to mimic screenshot tone.
    const hint = createEl("div", {
      style: "margin-top:2px;color:rgba(232,238,252,.72);font-size:12px;"
    });
    if (c.label === "Active Tokens") hint.textContent = "Currently monitoring";
    else if (c.label === "Triggered Tokens") hint.textContent = "Critical";
    else if (c.label === "Total Alerts") hint.textContent = "Last 30 days";
    else hint.textContent = "All configured canaries";

    card.append(top, hint);
    root.append(card);
  }
}

