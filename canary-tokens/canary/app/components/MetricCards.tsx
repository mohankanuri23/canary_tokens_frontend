import React from "react";

export function MetricCards({
  metrics
}: {
  metrics: { totalTokens: number; activeTokens: number; triggeredTokens: number; totalAlerts: number };
}) {
  const cards = [
    { variant: "metric--green", iconKind: "tokens", value: metrics.totalTokens, label: "Total Tokens", hint: "All configured canaries" },
    { variant: "metric--blue", iconKind: "active", value: metrics.activeTokens, label: "Active Tokens", hint: "Currently monitoring" },
    { variant: "metric--red", iconKind: "triggered", value: metrics.triggeredTokens, label: "Triggered Tokens", hint: "Critical" },
    { variant: "metric--amber", iconKind: "alerts", value: metrics.totalAlerts, label: "Total Alerts", hint: "Last 30 days" }
  ] as const;

  const iconSvg = (kind: string) => {
    const svgProps = {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const
    };
    if (kind === "tokens") {
      return (
        <svg {...svgProps} aria-hidden="true">
          <path d="M12 2l8 4v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4z" />
          <path d="M9 12l2 2 4-5" />
        </svg>
      );
    }
    if (kind === "active") {
      return (
        <svg {...svgProps} aria-hidden="true">
          <path d="M4 18V6" />
          <path d="M4 18h16" />
          <path d="M8 14l2-2 2 2 4-6" />
        </svg>
      );
    }
    if (kind === "triggered") {
      return (
        <svg {...svgProps} aria-hidden="true">
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        </svg>
      );
    }
    return (
      <svg {...svgProps} aria-hidden="true">
        <path d="M12 22c1.1 0 2-.9 2-2H10c0 1.1.9 2 2 2z" />
        <path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2v1h16v-1l-2-2z" />
      </svg>
    );
  };

  return (
    <div className="metrics-grid">
      {cards.map((c) => (
        <div key={c.label} className={`metric ${c.variant}`}>
          <div className="metric__top">
            <div className="metric__icon">{iconSvg(c.iconKind)}</div>
            <div>
              <div className="metric__value">{String(c.value)}</div>
              <div className="metric__label">{c.label}</div>
            </div>
          </div>
          <div style={{ marginTop: 2, color: "rgba(232,238,252,.72)", fontSize: 12 }}>{c.hint}</div>
        </div>
      ))}
    </div>
  );
}

