const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const crypto = require("crypto");

const { prisma } = require("./db");
const { createTokenBody, createAlertBody } = require("./validators");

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

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "up" });
  } catch (_e) {
    res.status(503).json({ ok: false, db: "down" });
  }
});

app.get("/api/tokens", async (_req, res) => {
  const tokens = await prisma.token.findMany({ orderBy: { createdAt: "desc" } });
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
  res.status(201).json(token);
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

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend running on http://localhost:${PORT}`);
});

