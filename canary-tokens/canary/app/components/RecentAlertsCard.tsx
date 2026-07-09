import React from "react";
import type { RecentAlert } from "../lib/dashboardData";

function SeverityIcon({ kind }: { kind: RecentAlert["severity"] }) {
  if (kind === "CRITICAL") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      </svg>
    );
  }

  if (kind === "WARNING") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export default function RecentAlertsCard({ alerts }: { alerts: RecentAlert[] }) {
  return (
    <div className="card card--alerts" aria-label="Recent alerts">
      <div className="card__header">
        <h3>Recent Alerts</h3>
        <a className="link" href="#">
          View All →
        </a>
      </div>
      <div className="alerts">
        {alerts.map((a) => (
          <div key={`${a.title}-${a.timestamp}`} className="alertRow">
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div style={{ width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.95 }}>
                <SeverityIcon kind={a.severity} />
              </div>
              <div className={`alertTag ${a.tagClass}`}>{a.severity}</div>
            </div>

            <div>
              <div className="alertTitle">{a.title}</div>
              <p className="alertDesc">{a.description}</p>
            </div>

            <div className="alertMeta">
              <div className="metaPill">{a.source}</div>
              <div style={{ color: "rgba(232,238,252,.62)" }}>{a.timestamp}</div>
              <div className="metaPill">{a.meta}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

