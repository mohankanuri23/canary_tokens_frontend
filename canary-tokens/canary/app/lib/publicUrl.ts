/**
 * Base URL used in QR codes / absolute trigger links so other devices can reach this app.
 * Priority: explicit override > PUBLIC_BASE_URL > request origin.
 */
export function resolvePublicBaseUrl(req: Request, override?: string | null): string {
  const trimmed = override?.trim();
  if (trimmed) {
    try {
      const u = new URL(trimmed);
      if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("Invalid scheme");
      return u.origin.replace(/\/+$/, "");
    } catch {
      // fall through
    }
  }
  const env = process.env.PUBLIC_BASE_URL?.trim();
  if (env) return env.replace(/\/+$/, "");
  return new URL(req.url).origin;
}

/** If override is a full URL, return its hostname when useful for authorizedSources. */
export function hostnameFromPublicBase(override?: string | null): string | undefined {
  const t = override?.trim();
  if (!t) return undefined;
  try {
    const h = new URL(t).hostname;
    if (!h) return undefined;
    const lower = h.toLowerCase();
    if (lower === "localhost" || lower === "127.0.0.1") return undefined;
    return h;
  } catch {
    return undefined;
  }
}
