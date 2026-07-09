"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar";
import HeroHeader from "../components/HeroHeader";
import { loadUserTokens, removeUserToken, type UserToken } from "../lib/userTokens";

const DEMO_TOKENS = [
  { name: "db-prod-watch", status: "Active" as const, tone: "rgba(38,208,124,.18)", border: "rgba(38,208,124,.45)" },
  { name: "web-admin-probe", status: "Active" as const, tone: "rgba(38,208,124,.18)", border: "rgba(38,208,124,.45)" },
  { name: "ftp-credential-sink", status: "Deployed" as const, tone: "rgba(43,123,255,.14)", border: "rgba(43,123,255,.45)" }
];

function tokenRowStyle(tone: string, border: string) {
  return {
    padding: "12px 12px",
    borderRadius: 14,
    border: `1px solid ${border}`,
    background: tone,
    display: "flex" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    gap: 12
  };
}

export default function MyTokensPage() {
  const [userTokens, setUserTokens] = useState<UserToken[]>([]);
  const [copiedId, setCopiedId] = useState<string>("");

  const refresh = useCallback(() => {
    setUserTokens(loadUserTokens());
  }, []);

  useEffect(() => {
    refresh();
    const onUpdated = () => refresh();
    window.addEventListener("canary-tokens-updated", onUpdated);
    window.addEventListener("storage", onUpdated);
    return () => {
      window.removeEventListener("canary-tokens-updated", onUpdated);
      window.removeEventListener("storage", onUpdated);
    };
  }, [refresh]);

  const userRows = useMemo(
    () =>
      userTokens.map((t) => ({
        key: t.id,
        name: t.name,
        sub: `${t.typeTitle} · ${t.callbackUrl}${t.alertEmail ? ` · Email: ${t.alertEmail}` : ""}`,
        status: t.status,
        tone: "rgba(38,208,124,.22)",
        border: "rgba(38,208,124,.55)",
        id: t.id,
        triggerUrl: t.triggerUrl
      })),
    [userTokens]
  );

  return (
    <div className="app-shell">
      <Topbar active="myTokens" />
      <HeroHeader title="My Tokens" subtitle="Manage deployed canaries (demo)" ctaText={null} />

      <main className="page">
        <section className="container" aria-label="My tokens list">
          <div className="card">
            <div className="card__header">
              <h3>My Tokens</h3>
            </div>
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
              {userRows.length > 0 && (
                <>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.06em", color: "rgba(232,238,252,.55)", textTransform: "uppercase" as const }}>
                    Your tokens
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {userRows.map((t) => (
                      <div key={t.key} style={tokenRowStyle(t.tone, t.border)}>
                        <div>
                          <div style={{ fontWeight: 900, color: "var(--text)" }}>{t.name}</div>
                          <div style={{ fontSize: 12, color: "rgba(232,238,252,.7)", marginTop: 4 }}>{t.status}</div>
                          <div style={{ fontSize: 11, color: "rgba(232,238,252,.5)", marginTop: 6, wordBreak: "break-all" as const }}>{t.sub}</div>

                          {t.triggerUrl && (
                            <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" as const }}>
                              {(() => {
                                const absolute = t.triggerUrl.startsWith("/") ? `${window.location.origin}${t.triggerUrl}` : t.triggerUrl;
                                return (
                              <input
                                className="input"
                                readOnly
                                value={absolute}
                                aria-label={`Trigger URL for ${t.name}`}
                                style={{
                                  width: "min(720px, 70vw)",
                                  fontSize: 12,
                                  padding: "10px 12px",
                                  borderRadius: 12
                                }}
                                onFocus={(e) => e.currentTarget.select()}
                              />
                                );
                              })()}
                              <button
                                type="button"
                                className="link"
                                style={{ background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit" }}
                                onClick={async () => {
                                  try {
                                    const absolute = t.triggerUrl!.startsWith("/") ? `${window.location.origin}${t.triggerUrl}` : t.triggerUrl!;
                                    await navigator.clipboard.writeText(absolute);
                                    setCopiedId(t.id);
                                    window.setTimeout(() => setCopiedId(""), 1200);
                                  } catch {
                                    // ignore clipboard errors
                                  }
                                }}
                              >
                                {copiedId === t.id ? "Copied" : "Copy"}
                              </button>
                            </div>
                          )}
                        </div>
                        <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
                          <button
                            type="button"
                            className="link"
                            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit" }}
                            onClick={async () => {
                              if (!t.triggerUrl) return;
                              const absolute = t.triggerUrl.startsWith("/") ? `${window.location.origin}${t.triggerUrl}` : t.triggerUrl;
                              try {
                                await navigator.clipboard.writeText(absolute);
                              } catch {
                                // ignore clipboard errors
                              }
                              window.open(absolute, "_blank", "noopener,noreferrer");
                            }}
                            aria-disabled={!t.triggerUrl}
                          >
                            View
                          </button>
                          <a className="link" href={`/create-token?edit=${encodeURIComponent(t.id)}`}>
                            Edit
                          </a>
                          <button
                            type="button"
                            className="link"
                            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit" }}
                            onClick={() => {
                              removeUserToken(t.id);
                              refresh();
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {userRows.length === 0 && (
                <p style={{ margin: 0, color: "rgba(232,238,252,.65)", fontSize: 14 }}>
                  No tokens yet.{" "}
                  <a className="link" href="/create-token">
                    Create one
                  </a>
                  .
                </p>
              )}

              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.06em", color: "rgba(232,238,252,.55)", textTransform: "uppercase" as const, marginTop: userRows.length ? 8 : 0 }}>
                Sample canaries
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {DEMO_TOKENS.map((t) => (
                  <div key={t.name} style={tokenRowStyle(t.tone, t.border)}>
                    <div>
                      <div style={{ fontWeight: 900, color: "var(--text)" }}>{t.name}</div>
                      <div style={{ fontSize: 12, color: "rgba(232,238,252,.7)", marginTop: 4 }}>{t.status}</div>
                    </div>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <a className="link" href="/">
                        View
                      </a>
                      <a className="link" href="/create-token">
                        Edit
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">Canary Tokens Demo</div>
      </footer>
    </div>
  );
}
