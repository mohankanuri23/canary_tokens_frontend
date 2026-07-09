const { z } = require("zod");

const createTokenBody = z.object({
  name: z.string().min(1).max(120),
  kind: z.string().min(1).max(60)
});

const createAlertBody = z.object({
  tokenId: z.string().uuid(),
  severity: z.enum(["INFO", "WARNING", "CRITICAL"]).optional(),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  source: z.string().max(200).optional(),
  meta: z.string().max(200).optional()
});

module.exports = { createTokenBody, createAlertBody };

