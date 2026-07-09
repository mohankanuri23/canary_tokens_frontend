import { NextResponse } from "next/server";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import QRCode from "qrcode";
import { createToken } from "../../../lib/tokenStore";
import { hostnameFromPublicBase, resolvePublicBaseUrl } from "../../../lib/publicUrl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function base64ToBytes(b64: string): Uint8Array {
  return Uint8Array.from(Buffer.from(b64, "base64"));
}

function getFileName(file: File): string {
  // Next's File has `name` in Node runtime; keep safe fallback.
  const anyFile = file as unknown as { name?: string };
  return anyFile?.name || "document.pdf";
}

function addUrlLinkAnnotation(pdfDoc: PDFDocument, pageIndex: number, rect: { x: number; y: number; w: number; h: number }, url: string) {
  const page = pdfDoc.getPages()[pageIndex];
  const { x, y, w, h } = rect;

  const annot = pdfDoc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: [x, y, x + w, y + h],
    Border: [0, 0, 0],
    A: {
      Type: "Action",
      S: "URI",
      URI: PDFString.of(url)
    }
  });

  const annotRef = pdfDoc.context.register(annot);
  const pageNode = page.node;
  const annots = pageNode.lookup(PDFName.of("Annots"));

  if (annots) {
    // If Annots exists, append.
    const arr = annots as any;
    if (typeof arr.push === "function") {
      arr.push(annotRef);
    } else {
      pageNode.set(PDFName.of("Annots"), pdfDoc.context.obj([annotRef]));
    }
  } else {
    pageNode.set(PDFName.of("Annots"), pdfDoc.context.obj([annotRef]));
  }
}

export async function POST(req: Request) {
  try {
    const fd = await req.formData();
    const pdfFile = fd.get("pdf");
    if (!(pdfFile instanceof File)) {
      return NextResponse.json({ error: "Missing PDF file." }, { status: 400 });
    }

    const name = String(fd.get("name") ?? "").trim();
    const typeId = String(fd.get("typeId") ?? "").trim();
    const typeTitle = String(fd.get("typeTitle") ?? "").trim();
    const callbackUrl = String(fd.get("callbackUrl") ?? "").trim();
    const alertEmail = String(fd.get("alertEmail") ?? "").trim();
    const secret = String(fd.get("secret") ?? "").trim();
    const schedule = String(fd.get("schedule") ?? "").trim();
    const authorizedSourcesRaw = String(fd.get("authorizedSources") ?? "").trim();
    const publicBaseUrlRaw = String(fd.get("publicBaseUrl") ?? "").trim();

    if (!name || !typeId || !typeTitle || !callbackUrl) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    let authList = authorizedSourcesRaw
      ? authorizedSourcesRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const baseUrl = resolvePublicBaseUrl(req, publicBaseUrlRaw || undefined);
    const hostFromPublic = hostnameFromPublicBase(publicBaseUrlRaw || baseUrl);
    if (hostFromPublic && !authList.includes(hostFromPublic)) {
      authList = [...authList, hostFromPublic];
    }

    const { tokenId, triggerUrl } = await createToken({
      name,
      typeId,
      typeTitle,
      callbackUrl,
      alertEmail: alertEmail || undefined,
      secret: secret || undefined,
      schedule: schedule || undefined,
      authorizedSources: authList.length ? authList : undefined
    });

    const absoluteTriggerUrl = new URL(triggerUrl, baseUrl).toString();

    const inputBytes = new Uint8Array(await pdfFile.arrayBuffer());
    const pdfDoc = await PDFDocument.load(inputBytes);
    const pages = pdfDoc.getPages();
    if (pages.length === 0) {
      return NextResponse.json({ error: "PDF has no pages." }, { status: 400 });
    }

    // Create a QR code image with the trigger URL.
    const qrDataUrl = await QRCode.toDataURL(absoluteTriggerUrl, { margin: 1, scale: 6 });
    const qrBase64 = qrDataUrl.split(",")[1] || "";
    const qrBytes = base64ToBytes(qrBase64);
    const qrImg = await pdfDoc.embedPng(qrBytes);

    // Stamp onto the first page (bottom-right).
    const page = pages[0]!;
    const { width, height } = page.getSize();
    const size = Math.min(140, Math.max(90, Math.floor(Math.min(width, height) * 0.18)));
    const pad = 18;
    const x = Math.max(pad, width - size - pad);
    const y = pad;

    page.drawImage(qrImg, { x, y, width: size, height: size, opacity: 0.92 });
    page.drawText("Scan/Click to verify", {
      x,
      y: y + size + 6,
      size: 10,
      color: undefined
    });

    // Make the QR image area clickable (URL link annotation).
    addUrlLinkAnnotation(pdfDoc, 0, { x, y, w: size, h: size }, absoluteTriggerUrl);

    // Also add an invisible 1x1 clickable area near the top-left as a "hidden" canary.
    addUrlLinkAnnotation(pdfDoc, 0, { x: 2, y: height - 4, w: 1, h: 1 }, absoluteTriggerUrl);

    // Set metadata (optional).
    try {
      pdfDoc.setTitle(`${name} - Canary Token`);
      pdfDoc.setSubject(`Canary token trigger: ${tokenId}`);
    } catch {
      // ignore metadata failures
    }

    const outBytes = await pdfDoc.save();
    const originalName = getFileName(pdfFile);
    const safeBase = originalName.toLowerCase().endsWith(".pdf") ? originalName.slice(0, -4) : originalName;
    const downloadName = `${safeBase}-canary.pdf`;

    return new NextResponse(outBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "X-Token-Id": tokenId,
        "X-Trigger-Url": absoluteTriggerUrl,
        "Cache-Control": "no-store"
      }
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

