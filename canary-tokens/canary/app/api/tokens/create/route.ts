import { NextResponse } from "next/server";
import { createToken } from "../../../lib/tokenStore";
import { hostnameFromPublicBase, resolvePublicBaseUrl } from "../../../lib/publicUrl";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      typeId?: string;
      typeTitle?: string;
      callbackUrl?: string;
      alertEmail?: string;
      secret?: string;
      schedule?: string;
      authorizedSources?: string[] | string;
      publicBaseUrl?: string;
    };

    if (!body.name || !body.typeId || !body.typeTitle || !body.callbackUrl) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    let authList = Array.isArray(body.authorizedSources)
      ? body.authorizedSources
      : typeof body.authorizedSources === "string"
        ? body.authorizedSources.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

    const baseUrl = resolvePublicBaseUrl(req, body.publicBaseUrl?.trim() || undefined);
    const hostFromPublic = hostnameFromPublicBase(body.publicBaseUrl?.trim() || baseUrl);
    if (hostFromPublic && !authList.includes(hostFromPublic)) {
      authList = [...authList, hostFromPublic];
    }

    const { tokenId, triggerUrl } = await createToken({
      name: body.name,
      typeId: body.typeId,
      typeTitle: body.typeTitle,
      callbackUrl: body.callbackUrl,
      alertEmail: body.alertEmail,
      secret: body.secret,
      schedule: body.schedule,
      authorizedSources: authList.length ? authList : undefined
    });

    const absoluteTriggerUrl = new URL(triggerUrl, baseUrl).toString();

    return NextResponse.json({ tokenId, triggerUrl: absoluteTriggerUrl }, { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

