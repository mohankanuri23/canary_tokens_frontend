export type Severity = "CRITICAL" | "WARNING" | "INFO";

export type RecentAlert = {
  severity: Severity;
  tagClass: string;
  title: string;
  description: string;
  source: string;
  timestamp: string;
  meta: string;
};

export type DashboardData = {
  navActive: string;
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
  };
  metrics: {
    totalTokens: number;
    activeTokens: number;
    triggeredTokens: number;
    totalAlerts: number;
  };
  recentAlerts: RecentAlert[];
};

export const dashboardData: DashboardData = {
  navActive: "Live Demo",
  hero: {
    title: "Live Demonstration",
    subtitle: "Interactive Canary Token System - Real-time Monitoring",
    primaryCta: "Create Token"
  },
  metrics: {
    totalTokens: 3,
    activeTokens: 2,
    triggeredTokens: 1,
    totalAlerts: 2
  },
  recentAlerts: [
    {
      severity: "CRITICAL",
      tagClass: "tag--critical",
      title: "Database Connection String",
      description: "Attempted to access database connection string from unauthorized location",
      source: "IP: 192.168.1.147",
      timestamp: "3/19/2026, 2:15:23 PM",
      meta: "Warning - Polling"
    },
    {
      severity: "WARNING",
      tagClass: "tag--warning",
      title: "Suspicious HTTP Request",
      description: "Outbound request matched token pattern. Validate source and rotate credentials.",
      source: "IP: 10.0.0.44",
      timestamp: "3/19/2026, 2:18:07 PM",
      meta: "Watchlist Hit"
    },
    {
      severity: "INFO",
      tagClass: "tag--info",
      title: "Credential Probe",
      description: "Credential probe attempt observed. No access granted.",
      source: "Host: web-12",
      timestamp: "3/19/2026, 2:21:40 PM",
      meta: "Blocked"
    }
  ]
};

