import { NextResponse } from "next/server";
import { triggerToken } from "../../lib/tokenStore";

export const dynamic = "force-dynamic";

function normalizeSource(source: string): string {
  const s = source.trim();
  const lower = s.toLowerCase();
  if (!s || lower === "local") return "local";
  if (lower === "127.0.0.1" || lower === "::1" || lower === "localhost") return "local";
  if (lower.startsWith("::ffff:127.0.0.1")) return "local";
  return s;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const tokenId = url.searchParams.get("tokenId") || "";
  const sig = url.searchParams.get("sig") || "";

  if (!tokenId || !sig) {
    return NextResponse.json({ error: "Missing tokenId or sig." }, { status: 400 });
  }

  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const cfIp = req.headers.get("cf-connecting-ip");
  const rawSource =
    (forwarded && forwarded.split(",")[0]?.trim()) ||
    realIp?.trim() ||
    cfIp?.trim() ||
    "local";
  const source = normalizeSource(rawSource);

  const userAgent = req.headers.get("user-agent") || undefined;

  const result = await triggerToken({ tokenId, sig, source, userAgent });
  if (!result.ok || !result.alert) {
    return NextResponse.json({ error: "Invalid trigger." }, { status: result.status });
  }

  // Canary tokens usually return a “normal” response for stealth; 204 is common.
  return new NextResponse(null, { status: 204 });
}

