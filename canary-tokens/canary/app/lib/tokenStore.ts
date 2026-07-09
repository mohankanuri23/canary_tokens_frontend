import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { decryptSecret, encryptSecret, signatureForTokenSecret, type EncryptedSecret } from "./tokenCrypto";
import { sendAlertEmail } from "./email";

export type Severity = "CRITICAL" | "WARNING" | "INFO";

export type StoredToken = {
  id: string;
  name: string;
  typeId: string;
  typeTitle: string;
  callbackUrl: string;
  alertEmail?: string;
  authorizedSources?: string[];
  encryptedTriggerSecret: EncryptedSecret;
  schedule?: string;
  createdAt: string;
  status: "Active" | "Deployed";
};

export type StoredAlert = {
  id: string;
  tokenId: string;
  severity: Severity;
  tagClass: string;
  title: string;
  description: string;
  source: string;
  timestamp: string;
  meta: string;
};

// Use a stable path across all Next runtime contexts (RSC, route handlers, etc).
// `process.cwd()` is the Next project root (the `canary/` folder).
const DATA_DIR = path.join(process.cwd(), ".data");
const TOKENS_FILE = path.join(DATA_DIR, "tokens.json");
const ALERTS_FILE = path.join(DATA_DIR, "alerts.json");

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJsonFile<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, "utf8");
    if (!raw.trim()) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile<T>(file: string, value: T) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(value, null, 2), "utf8");
}

function tagClassForSeverity(sev: Severity): string {
  if (sev === "CRITICAL") return "tag--critical";
  if (sev === "WARNING") return "tag--warning";
  return "tag--info";
}

function normalizeSourceKey(source: string): string {
  const s = source.trim();
  const lower = s.toLowerCase();
  if (lower.startsWith("::ffff:")) return s.slice(7).trim();
  return s;
}

function sourceIsLocal(source: string): boolean {
  const key = normalizeSourceKey(source).toLowerCase();
  return (
    key === "local" ||
    key === "127.0.0.1" ||
    key === "::1" ||
    key === "localhost" ||
    key.startsWith("::ffff:127.0.0.1")
  );
}

/**
 * "You" = any string listed in authorizedSources (e.g. local, 192.168.1.10, your public IP).
 * Anyone else → not authorized → CRITICAL when a list exists.
 */
function isAuthorizedSource(source: string, authorizedSources: string[] | undefined): boolean {
  if (!Array.isArray(authorizedSources) || authorizedSources.length === 0) return false;
  const src = normalizeSourceKey(source);
  const srcLower = src.toLowerCase();
  for (const a of authorizedSources) {
    const entry = normalizeSourceKey(a);
    const el = entry.toLowerCase();
    if (el === srcLower) return true;
  }
  if (authorizedSources.some((a) => normalizeSourceKey(a).toLowerCase() === "local") && sourceIsLocal(src)) {
    return true;
  }
  return false;
}

function isDuplicateAlert(candidate: { tokenId: string; source: string; userAgent?: string }, alerts: StoredAlert[]): StoredAlert | undefined {
  const now = Date.now();
  const windowMs = 15_000;
  const ua = (candidate.userAgent || "").slice(0, 80);

  for (const a of alerts.slice(0, 25)) {
    if (a.tokenId !== candidate.tokenId) continue;
    if (a.source !== candidate.source) continue;
    if (ua && !a.meta.includes(`UA: ${ua}`)) continue;
    const t = Date.parse(a.timestamp);
    if (!Number.isFinite(t)) continue;
    if (now - t <= windowMs) return a;
  }
  return undefined;
}

export function getAllTokens(): StoredToken[] {
  return readJsonFile<StoredToken[]>(TOKENS_FILE, []);
}

export function getAllAlerts(): StoredAlert[] {
  return readJsonFile<StoredAlert[]>(ALERTS_FILE, []);
}

export async function createToken(input: {
  name: string;
  typeId: string;
  typeTitle: string;
  callbackUrl: string;
  alertEmail?: string;
  secret?: string;
  schedule?: string;
  authorizedSources?: string[];
}): Promise<{ tokenId: string; triggerUrl: string }> {
  const tokens = getAllTokens();

  const tokenId = randomUUID();
  const triggerSecret = (input.secret && input.secret.trim()) || randomUUID().replace(/-/g, "");

  const encryptedTriggerSecret = encryptSecret(triggerSecret);
  const authorizedSources =
    input.authorizedSources?.map((s) => s.trim()).filter(Boolean) ?? undefined;
  const newToken: StoredToken = {
    id: tokenId,
    name: input.name.trim(),
    typeId: input.typeId,
    typeTitle: input.typeTitle,
    callbackUrl: input.callbackUrl.trim(),
    alertEmail: input.alertEmail?.trim() || undefined,
    authorizedSources: authorizedSources && authorizedSources.length ? authorizedSources : undefined,
    encryptedTriggerSecret,
    schedule: input.schedule?.trim() || undefined,
    createdAt: new Date().toISOString(),
    status: "Active"
  };

  tokens.unshift(newToken);
  writeJsonFile(TOKENS_FILE, tokens);

  const sig = signatureForTokenSecret(triggerSecret, tokenId);
  // Use relative URL so it works regardless of port.
  const triggerUrl = `/api/trigger?tokenId=${encodeURIComponent(tokenId)}&sig=${encodeURIComponent(sig)}`;
  return { tokenId, triggerUrl };
}

export async function triggerToken(input: {
  tokenId: string;
  sig: string;
  source: string;
  userAgent?: string;
}): Promise<{ ok: boolean; status: number; alert?: StoredAlert }> {
  const tokens = getAllTokens();
  const token = tokens.find((t) => t.id === input.tokenId);
  if (!token) return { ok: false, status: 404 };

  const decrypted = decryptSecret(token.encryptedTriggerSecret);
  const expectedSig = signatureForTokenSecret(decrypted, token.id);
  if (expectedSig !== input.sig) return { ok: false, status: 401 };

  const isAuthorized = isAuthorizedSource(input.source, token.authorizedSources);

  // If you configured authorized sources: only those are INFO; everyone else (any other IP/network) is CRITICAL.
  // If you left the list empty: treat every trigger as CRITICAL (no "trusted" viewers).
  const sev: Severity =
    Array.isArray(token.authorizedSources) && token.authorizedSources.length
      ? isAuthorized
        ? "INFO"
        : "CRITICAL"
      : "CRITICAL";

  const now = new Date().toISOString();
  const ua = input.userAgent ? input.userAgent.slice(0, 80) : "";

  const alerts = getAllAlerts();
  const existing = isDuplicateAlert({ tokenId: token.id, source: input.source, userAgent: ua }, alerts);
  if (existing) return { ok: true, status: 200, alert: existing };
  const alert: StoredAlert = {
    id: randomUUID(),
    tokenId: token.id,
    severity: sev,
    tagClass: tagClassForSeverity(sev),
    title: `Token Accessed: ${token.name}`,
    description: `A canary token was triggered (${token.typeTitle}).`,
    source: input.source,
    timestamp: now,
    meta: `Callback: ${token.callbackUrl}${token.alertEmail ? ` · Email: ${token.alertEmail}` : ""}${
      token.authorizedSources?.length ? ` · Authorized: ${isAuthorized ? "yes" : "no"}` : ""
    }${ua ? ` · UA: ${ua}` : ""}`
  };

  alerts.unshift(alert);
  // keep last 1000
  writeJsonFile(ALERTS_FILE, alerts.slice(0, 1000));

  // Best-effort webhook callback
  try {
    if (token.callbackUrl) {
      await fetch(token.callbackUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tokenId: token.id,
          tokenName: token.name,
          typeId: token.typeId,
          typeTitle: token.typeTitle,
          alert
        })
      });
    }
  } catch {
    // Intentionally ignore webhook failures for demo stability.
  }

  // Best-effort email sending
  try {
    if (token.alertEmail) {
      await sendAlertEmail({
        to: token.alertEmail,
        subject: `Canary Token Triggered: ${token.name}`,
        text: `A canary token was triggered.\n\nName: ${token.name}\nType: ${token.typeTitle}\nSource: ${input.source}\nTime: ${now}\n\nAlert meta: ${alert.meta}`
      });
    }
  } catch {
    // Keep serving the trigger response even if email fails.
  }

  return { ok: true, status: 200, alert };
}

export function computeDashboardData() {
  const tokens = getAllTokens();
  const alerts = getAllAlerts();

  const totalTokens = tokens.length;
  const activeTokens = tokens.filter((t) => t.status === "Active").length;
  const triggeredTokenIds = new Set(alerts.map((a) => a.tokenId));
  const triggeredTokens = triggeredTokenIds.size;
  const totalAlerts = alerts.length;

  // Match the front-end type/shape.
  const recentAlerts = alerts.slice(0, 3).map((a) => ({
    severity: a.severity,
    tagClass: a.tagClass,
    title: a.title,
    description: a.description,
    source: a.source,
    timestamp: new Date(a.timestamp).toLocaleString(),
    meta: a.meta
  }));

  return {
    navActive: "Live Demo",
    hero: {
      title: "Live Demonstration",
      subtitle: "Interactive Canary Token System - Real-time Monitoring",
      primaryCta: "Create Token"
    },
    metrics: { totalTokens, activeTokens, triggeredTokens, totalAlerts },
    recentAlerts
  };
}

