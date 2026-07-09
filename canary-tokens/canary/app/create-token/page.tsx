"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { addUserToken, getUserTokenById, updateUserToken } from "../lib/userTokens";

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l8 4v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4z" />
      <path d="M9 12l2 2 4-5" />
    </svg>
  );
}

function NavChevron() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function TokenTypeIcon({ kind }: { kind: string }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const
  };

  switch (kind) {
    case "doc":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M16 13H8" />
          <path d="M16 17H8" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 0 20" />
          <path d="M12 2a15.3 15.3 0 0 0 0 20" />
        </svg>
      );
    case "db":
      return (
        <svg {...common}>
          <path d="M12 2c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z" />
          <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
          <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
        </svg>
      );
    case "server":
      return (
        <svg {...common}>
          <path d="M4 4h16v6H4z" />
          <path d="M4 14h16v6H4z" />
          <path d="M7 7h.01" />
          <path d="M7 17h.01" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <path d="M4 4h16v16H4z" />
          <path d="M4 6l8 6 8-6" />
        </svg>
      );
    default:
      // code
      return (
        <svg {...common}>
          <path d="M16 18l6-6-6-6" />
          <path d="M8 6l-6 6 6 6" />
          <path d="M10 20l4-16" />
        </svg>
      );
  }
}

function Topbar({ active }: { active: string }) {
  const topRight = {
    createTokenHref: "/create-token",
    myTokensHref: "/my-tokens",
    alertsHref: "/alerts",
    analyticsHref: "/analytics"
  };

  return (
    <header id="topbar" className="topbar" aria-label="Top navigation">
      <div className="topbar__inner container">
        <div className="brand">
          <div className="metric__icon" style={{ width: 42, height: 42, border: "1px solid rgba(255,255,255,.14)", background: "rgba(255,255,255,.04)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldIcon />
          </div>
          <div className="brand__title">
            <div className="brand__name">Canary Tokens</div>
            <div className="brand__tag">Proactive Threat Detection</div>
          </div>
        </div>

        <nav className="nav" aria-label="Primary" />

        <div className="topbar__right">
          <a className={`pill pill--primary ${active === "createToken" ? "pill--active" : ""}`.trim()} href={topRight.createTokenHref}>
            + Create Token
          </a>
          <a className={`pill ${active === "myTokens" ? "pill--active" : ""}`.trim()} href={topRight.myTokensHref}>
            My Tokens
          </a>
          <a className={`pill ${active === "alerts" ? "pill--active" : ""}`.trim()} href={topRight.alertsHref}>
            Alerts
          </a>
          <a className={`pill ${active === "analytics" ? "pill--active" : ""}`.trim()} href={topRight.analyticsHref}>
            Analytics
          </a>
        </div>
      </div>
    </header>
  );
}

export default function CreateTokenPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit") || "";
  const tokenTypes = useMemo(
    () => [
      { id: "document", title: "Document Token", desc: "Embed in Word, PDF, or Excel files", icon: "doc", accent: "rgba(43,123,255,.55)" },
      { id: "web", title: "Web Token", desc: "DNS records, URLs, or web bugs", icon: "globe", accent: "rgba(38,208,124,.55)" },
      { id: "database", title: "Database Token", desc: "SQL queries or connection strings", icon: "db", accent: "rgba(155,123,255,.55)" },
      { id: "infrastructure", title: "Infrastructure Token", desc: "Cloud instances, API keys, config files", icon: "server", accent: "rgba(255,77,77,.50)" },
      { id: "email", title: "Email Token", desc: "Email address honeypot", icon: "mail", accent: "rgba(255,204,51,.55)" },
      { id: "code", title: "Code Token", desc: "Embedded in source code repositories", icon: "code", accent: "rgba(43,123,255,.50)" }
    ],
    []
  );

  const [selectedId, setSelectedId] = useState<string>(tokenTypes[0]?.id ?? "document");
  const [status, setStatus] = useState<string>("");
  const [pdfFileName, setPdfFileName] = useState<string>("");

  const selected = tokenTypes.find((t) => t.id === selectedId) ?? tokenTypes[0];

  const [initial, setInitial] = useState<{
    tokenName: string;
    callbackUrl: string;
    publicBaseUrl: string;
    authorizedSources: string;
    alertEmail: string;
    secret: string;
    schedule: string;
  }>({
    tokenName: "",
    callbackUrl: "",
    publicBaseUrl: "",
    authorizedSources: "local",
    alertEmail: "",
    secret: "",
    schedule: ""
  });

  useEffect(() => {
    // If user is accessing the app via LAN IP/hostname (not localhost),
    // include it in authorized sources so triggers from this same machine are INFO.
    // Prefill public URL so QR/links work from other devices on the network.
    if (editId) return; // don't override during edit
    setInitial((cur) => {
      const host = typeof window !== "undefined" && window.location?.hostname ? window.location.hostname : "";
      const lower = host.toLowerCase();
      const isLocalHost = !host || lower === "localhost" || lower === "127.0.0.1" || lower === "::1";
      if (isLocalHost) return cur;
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const parts = cur.authorizedSources
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.includes(host)) {
        return { ...cur, publicBaseUrl: cur.publicBaseUrl || origin };
      }
      return {
        ...cur,
        publicBaseUrl: cur.publicBaseUrl || origin,
        authorizedSources: ["local", host, ...parts.filter((p) => p !== "local")].join(",")
      };
    });
  }, [editId]);

  useEffect(() => {
    if (!editId) return;
    const tok = getUserTokenById(editId);
    if (!tok) return;
    setSelectedId(tok.typeId || "document");
    setInitial({
      tokenName: tok.name || "",
      callbackUrl: tok.callbackUrl || "",
      publicBaseUrl: "",
      authorizedSources: "local",
      alertEmail: tok.alertEmail || "",
      secret: tok.secret || "",
      schedule: tok.schedule || ""
    });
  }, [editId]);

  return (
    <>
      <div className="app-shell">
        <Topbar active="createToken" />

        <main className="page">
          <section className="container" aria-label="Create token">
            <div className="card">
              <div className="card__header">
                <h3>
                  Select Token Type <span className="reqAsterisk" aria-hidden="true">*</span>
                </h3>
              </div>

              <div style={{ padding: 16 }}>
                <div className="tokenTypeGrid">
                  {tokenTypes.map((type) => (
                    <div
                      key={type.id}
                      role="button"
                      tabIndex={0}
                      className={`tokenTypeCard ${type.id === selectedId ? "tokenTypeCard--selected" : ""}`.trim()}
                      onClick={() => setSelectedId(type.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(type.id);
                        }
                      }}
                      aria-pressed={type.id === selectedId}
                    >
                      <div className="tokenTypeTop">
                        <div className="tokenTypeIcon" style={{ color: type.accent }}>
                          <TokenTypeIcon kind={type.icon} />
                        </div>
                        <div>
                          <div className="tokenTypeTitle">{type.title}</div>
                          <div className="tokenTypeDesc">{type.desc}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ height: 14 }} />

            <div className="card">
              <div className="card__header">
                <h3>Token Details</h3>
              </div>

              <div style={{ padding: 16 }}>
                <form
                  key={editId || "new"}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const tokenName = String(fd.get("tokenName") ?? "").trim();
                    const callbackUrl = String(fd.get("callbackUrl") ?? "").trim();
                    const authorizedSources = String(fd.get("authorizedSources") ?? "").trim();
                    const alertEmail = String(fd.get("alertEmail") ?? "").trim();
                    const secret = String(fd.get("secret") ?? "").trim();
                    const schedule = String(fd.get("schedule") ?? "").trim();
                    const publicBaseUrl = String(fd.get("publicBaseUrl") ?? "").trim();
                    const pdf = fd.get("pdf") as File | null;

                    setStatus(editId ? "Updating token…" : "Creating encrypted token…");

                    try {
                      if (editId) {
                        const updated = updateUserToken(editId, {
                          name: tokenName,
                          typeId: selected.id,
                          typeTitle: selected.title,
                          callbackUrl,
                          alertEmail: alertEmail || undefined,
                          secret: secret || undefined,
                          schedule: schedule || undefined
                        });
                        if (!updated) throw new Error("Token not found.");
                        setStatus("Token updated. Redirecting to My Tokens…");
                        router.push("/my-tokens");
                        return;
                      }

                      // If user uploaded a PDF for a document token, generate a stamped PDF + token.
                      if (selected.id === "document" && pdf && typeof pdf === "object" && "arrayBuffer" in pdf && (pdf as File).size > 0) {
                        const uiHost = typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";
                        const onLocalUi =
                          uiHost === "localhost" || uiHost === "127.0.0.1" || uiHost === "";
                        if (onLocalUi && !publicBaseUrl) {
                          throw new Error(
                            'Set "Public URL for QR" to http://YOUR_PC_LAN_IP:3000 (not localhost). Other devices cannot reach localhost on your computer, so no alert is created. Find your IPv4 in ipconfig and allow port 3000 in Windows Firewall.'
                          );
                        }
                        setStatus("Creating token + stamping PDF…");
                        const upload = new FormData();
                        upload.set("pdf", pdf);
                        upload.set("name", tokenName);
                        upload.set("typeId", selected.id);
                        upload.set("typeTitle", selected.title);
                        upload.set("callbackUrl", callbackUrl);
                        if (publicBaseUrl) upload.set("publicBaseUrl", publicBaseUrl);
                        if (alertEmail) upload.set("alertEmail", alertEmail);
                        if (secret) upload.set("secret", secret);
                        if (schedule) upload.set("schedule", schedule);
                        if (authorizedSources) upload.set("authorizedSources", authorizedSources);

                        const res = await fetch("/api/tokens/create-pdf", { method: "POST", body: upload });
                        if (!res.ok) {
                          const text = await res.text().catch(() => "");
                          throw new Error(text || `Request failed: ${res.status}`);
                        }

                        const triggerUrl = res.headers.get("x-trigger-url") || "";
                        const tokenId = res.headers.get("x-token-id") || "";

                        const blob = await res.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `${tokenName || "document"}-canary.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        window.URL.revokeObjectURL(url);

                        addUserToken({
                          name: tokenName,
                          typeId: selected.id,
                          typeTitle: selected.title,
                          callbackUrl,
                          triggerUrl: triggerUrl || undefined,
                          alertEmail: alertEmail || undefined,
                          secret: secret || undefined,
                          schedule: schedule || undefined
                        });

                        setStatus("Token created and PDF downloaded. Redirecting to My Tokens…");
                        router.push("/my-tokens");
                        return;
                      }

                      const res = await fetch("/api/tokens/create", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          name: tokenName,
                          typeId: selected.id,
                          typeTitle: selected.title,
                          callbackUrl,
                          alertEmail: alertEmail || undefined,
                          secret: secret || undefined,
                          schedule: schedule || undefined,
                          publicBaseUrl:
                            (selected.id === "document" || selected.id === "web") && publicBaseUrl
                              ? publicBaseUrl
                              : undefined,
                          authorizedSources:
                            selected.id === "document" || selected.id === "web"
                              ? authorizedSources
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean)
                              : undefined
                        })
                      });

                      if (!res.ok) {
                        const text = await res.text().catch(() => "");
                        throw new Error(text || `Request failed: ${res.status}`);
                      }

                      const data = (await res.json()) as { tokenId: string; triggerUrl: string };

                      addUserToken({
                        name: tokenName,
                        typeId: selected.id,
                        typeTitle: selected.title,
                        callbackUrl,
                        triggerUrl: data.triggerUrl,
                        alertEmail: alertEmail || undefined,
                        secret: secret || undefined,
                        schedule: schedule || undefined
                      });

                      setStatus("Token created. Redirecting to My Tokens…");
                      router.push("/my-tokens");
                    } catch (err) {
                      const msg = err instanceof Error ? err.message : String(err);
                      setStatus(editId ? `Failed to update token: ${msg}` : `Failed to create token: ${msg}`);
                    }
                  }}
                >
                  <div className="fieldGrid">
                    <div className="field">
                      <label htmlFor="tokenName">Token Name</label>
                      <input
                        id="tokenName"
                        name="tokenName"
                        className="input"
                        placeholder="e.g. db-prod-watch"
                        required
                        defaultValue={initial.tokenName}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="callbackUrl">Callback URL</label>
                      <input
                        id="callbackUrl"
                        name="callbackUrl"
                        className="input"
                        placeholder="https://example.com/alert"
                        required
                        defaultValue={initial.callbackUrl}
                      />
                    </div>
                  </div>

                  {(selected.id === "document" || selected.id === "web") && (
                    <div style={{ marginTop: 12 }} className="field">
                      <label htmlFor="publicBaseUrl">Public URL for QR / trigger link (required for other devices)</label>
                      <input
                        id="publicBaseUrl"
                        name="publicBaseUrl"
                        className="input"
                        placeholder="http://192.168.1.10:3000"
                        defaultValue={initial.publicBaseUrl}
                      />
                      <div style={{ marginTop: 8, color: "rgba(232,238,252,.6)", fontSize: 12, lineHeight: 1.35 }}>
                        Use the address other phones/PCs use to reach this app (your PC’s LAN IP + port 3000). If the QR contains{" "}
                        <code>localhost</code>, opening it on another device talks to that device—not your server—so{" "}
                        <b>no alert</b> is recorded. Run <code>next dev</code> with the host reachable on the LAN and open Windows
                        Firewall for TCP 3000 if needed.
                      </div>
                    </div>
                  )}

                  {selected.id === "document" && (
                    <div style={{ marginTop: 12 }} className="field">
                      <label htmlFor="pdf">Upload PDF (recommended)</label>
                      <input
                        id="pdf"
                        name="pdf"
                        type="file"
                        accept="application/pdf"
                        className="input"
                        onChange={(e) => setPdfFileName(e.currentTarget.files?.[0]?.name || "")}
                      />
                      {pdfFileName ? (
                        <div style={{ marginTop: 8, color: "rgba(232,238,252,.6)", fontSize: 12, lineHeight: 1.35 }}>
                          Selected: <code>{pdfFileName}</code>. After creation, you’ll download a new PDF that contains a QR/link canary.
                        </div>
                      ) : (
                        <div style={{ marginTop: 8, color: "rgba(232,238,252,.6)", fontSize: 12, lineHeight: 1.35 }}>
                          Upload a PDF and we’ll return a stamped copy containing a QR code + clickable link that triggers an alert.
                        </div>
                      )}
                    </div>
                  )}

                  {selected.id === "document" && (
                    <div style={{ marginTop: 12, color: "rgba(232,238,252,.6)", fontSize: 12, lineHeight: 1.35 }}>
                      If you don’t upload a PDF, you can still copy the “Trigger URL” from{" "}
                      <a className="link" href="/my-tokens">
                        My Tokens
                      </a>{" "}
                      and embed it as a hyperlink inside a document.
                    </div>
                  )}

                  {(selected.id === "document" || selected.id === "web") && (
                    <div style={{ marginTop: 12 }} className="field">
                      <label htmlFor="authorizedSources">Authorized sources (comma-separated)</label>
                      <input
                        id="authorizedSources"
                        name="authorizedSources"
                        className="input"
                        placeholder="local, 192.168.1.10"
                        defaultValue={initial.authorizedSources}
                      />
                      <div style={{ marginTop: 8, color: "rgba(232,238,252,.6)", fontSize: 12, lineHeight: 1.35 }}>
                        If the trigger request comes from an authorized source, Alerts will be marked <b>INFO</b>. Otherwise it will be marked <b>CRITICAL</b>.
                        For testing on your own machine, keep <code>local</code>.
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: 12 }} className="field">
                    <label htmlFor="alertEmail">Email for alerts (optional)</label>
                    <input
                      id="alertEmail"
                      name="alertEmail"
                      type="email"
                      className="input"
                      placeholder="you@example.com"
                      defaultValue={initial.alertEmail}
                    />
                  </div>

                  <div className="fieldGrid">
                    <div className="field">
                      <label htmlFor="secret">Secret (optional)</label>
                      <input id="secret" name="secret" className="input" placeholder="rotating-key" defaultValue={initial.secret} />
                    </div>
                    <div className="field">
                      <label htmlFor="schedule">Polling / Schedule</label>
                      <input id="schedule" name="schedule" className="input" placeholder="Every 5 minutes" defaultValue={initial.schedule} />
                    </div>
                  </div>

                  <div className="modal__footer" style={{ paddingLeft: 0, paddingRight: 0 }}>
                    <button className="btn btn--ghost" type="button" onClick={() => (window.location.href = "/")} aria-label="Cancel">
                      Cancel
                    </button>
                    <button className="btn btn--green" type="submit">
                      {editId ? "Save Changes" : "Create Token"}
                    </button>
                  </div>
                </form>

                <p id="createTokenStatus" style={{ margin: "12px 0 0", color: "rgba(232,238,252,.72)", fontSize: 13 }}>
                  {status}
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>

      <footer className="footer">
        <div className="container footer__inner">Canary Tokens Demo</div>
      </footer>
    </>
  );
}

