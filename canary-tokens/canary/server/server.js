const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const crypto = require("crypto");
const { dashboardData } = require("./dashboardData");
const { prisma } = require("./src/db");
const { createTokenBody, createAlertBody } = require("./src/validators");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

app.use(express.json());

app.use(
  cors({
    origin: FRONTEND_ORIGIN
  })
);

function severityTagClass(severity) {
  if (severity === "CRITICAL") return "tag--critical";
  if (severity === "WARNING") return "tag--warning";
  return "tag--info";
}

function formatTimestamp(dt) {
  try {
    return new Date(dt).toLocaleString();
  } catch {
    return "";
  }
}

function getRequestIp(req) {
  const xf = req.headers["x-forwarded-for"];
  if (typeof xf === "string" && xf.length > 0) return xf.split(",")[0].trim();
  return req.ip;
}

function getBaseUrl(req) {
  const configured = process.env.PUBLIC_BASE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  const proto = req.headers["x-forwarded-proto"] ?? req.protocol;
  return `${proto}://${req.get("host")}`;
}

// Serve the front-end.
app.use(express.static(path.join(__dirname, "..", "client")));

app.get("/api/dashboard", async (_req, res) => {
  try {
    const [totalTokens, activeTokens, totalAlerts] = await Promise.all([
      prisma.token.count(),
      prisma.token.count({ where: { active: true } }),
      prisma.alert.count()
    ]);

    const triggeredTokenCount = await prisma.alert
      .findMany({ select: { tokenId: true }, distinct: ["tokenId"] })
      .then((rows) => rows.length);

    const recent = await prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
      include: { token: true },
      take: 6
    });

    res.json({
      navActive: dashboardData.navActive,
      hero: dashboardData.hero,
      metrics: {
        totalTokens,
        activeTokens,
        triggeredTokens: triggeredTokenCount,
        totalAlerts
      },
      recentAlerts: recent.map((a) => ({
        severity: a.severity,
        tagClass: severityTagClass(a.severity),
        title: a.title,
        description: a.description ?? "",
        source: a.source ?? "",
        timestamp: formatTimestamp(a.createdAt),
        meta: a.meta ?? (a.token ? `Token: ${a.token.name}` : "")
      }))
    });
  } catch (_e) {
    // Fallback to static demo data if DB is down.
    res.json(dashboardData);
  }
});

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "up" });
  } catch (_e) {
    res.status(503).json({ ok: false, db: "down" });
  }
});

app.get("/api/tokens", async (_req, res) => {
  const tokens = await prisma.token.findMany({
    orderBy: { createdAt: "desc" }
  });
  res.json(tokens);
});

app.post("/api/tokens", async (req, res) => {
  const parsed = createTokenBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
  }

  const secret = crypto.randomBytes(24).toString("hex");
  const token = await prisma.token.create({
    data: { ...parsed.data, secret }
  });
  const baseUrl = getBaseUrl(req);
  res.status(201).json({
    ...token,
    triggerUrl: `${baseUrl}/t/${token.secret}`
  });
});

app.get("/api/tokens/:id", async (req, res) => {
  const token = await prisma.token.findUnique({
    where: { id: req.params.id },
    include: { triggers: { orderBy: { createdAt: "desc" } } }
  });
  if (!token) return res.status(404).json({ error: "Not found" });
  res.json(token);
});

app.delete("/api/tokens/:id", async (req, res) => {
  try {
    await prisma.token.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (_e) {
    res.status(404).json({ error: "Not found" });
  }
});

app.get("/api/alerts", async (_req, res) => {
  const alerts = await prisma.alert.findMany({
    orderBy: { createdAt: "desc" },
    include: { token: true },
    take: 100
  });
  res.json(alerts);
});

// Use this as the "token triggered" endpoint later (webhook/canary ping).
app.post("/api/alerts", async (req, res) => {
  const parsed = createAlertBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid body", details: parsed.error.flatten() });
  }

  try {
    const alert = await prisma.alert.create({
      data: {
        tokenId: parsed.data.tokenId,
        severity: parsed.data.severity ?? "INFO",
        title: parsed.data.title,
        description: parsed.data.description,
        source: parsed.data.source,
        meta: parsed.data.meta
      }
    });
    res.status(201).json(alert);
  } catch (_e) {
    res.status(400).json({ error: "Could not create alert (tokenId invalid?)" });
  }
});

// Public trigger endpoint: visiting /t/:secret creates an alert silently.
app.get("/t/:secret", async (req, res) => {
  const secret = req.params.secret;
  const token = await prisma.token.findUnique({ where: { secret } });
  if (!token || token.active !== true) {
    return res.status(404).send("Not found");
  }

  const ip = getRequestIp(req);
  const ua = String(req.headers["user-agent"] ?? "");
  const source = ip ? `IP: ${ip}` : undefined;
  const meta = ua ? `UA: ${ua.slice(0, 160)}` : undefined;

  try {
    await prisma.alert.create({
      data: {
        tokenId: token.id,
        severity: "CRITICAL",
        title: `Token triggered: ${token.name}`,
        description: `A canary token (${token.kind}) was accessed.`,
        source,
        meta
      }
    });
  } catch (_e) {
    // Best-effort; never reveal internals to the visitor.
  }

  // Return a tiny 1x1 gif so this can be used as a web bug.
  const gif1x1 = Buffer.from(
    "R0lGODlhAQABAPAAAAAAAAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==",
    "base64"
  );
  res.setHeader("Content-Type", "image/gif");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).send(gif1x1);
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "client", "index.html"));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend running on http://localhost:${PORT}`);
});

