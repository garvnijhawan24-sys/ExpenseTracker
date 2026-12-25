import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { parseReceiptWithAI } from "@/lib/gemini";
import {
  checkRateLimit,
  detectImageMimeFromBytes,
  isSameOriginOrLocal,
  safeReadJson,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 6 * 1024 * 1024; // 6 MB
const MAX_TEXT_CHARS = 12_000;

export async function POST(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }

  // Require signed-in session so unauthenticated requests cannot burn Gemini quota
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Please sign in to scan receipts." }, { status: 401 });
  }

  // Rate limit: max 15 scans per minute per account
  const rl = checkRateLimit(`parse:${email}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Scan rate limit reached. Please wait a few seconds." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSecs) } }
    );
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    let rawText = "";
    let imageBase64: string | undefined;
    let mimeType: string | undefined;
    let fileName: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      rawText = String(formData.get("rawText") || "").slice(0, MAX_TEXT_CHARS);
      const file = formData.get("file");

      if (file && file instanceof File && file.size > 0) {
        if (file.size > MAX_UPLOAD_BYTES) {
          return NextResponse.json({ error: "Image must be under 6 MB." }, { status: 400 });
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        // Verify true image magic bytes instead of trusting Content-Type header
        const detectedMime = detectImageMimeFromBytes(buffer);
        if (!detectedMime) {
          return NextResponse.json(
            { error: "Unsupported file. Please upload a valid PNG, JPEG, WebP, or GIF image." },
            { status: 400 }
          );
        }
        imageBase64 = buffer.toString("base64");
        mimeType = detectedMime;
        fileName = file.name.replace(/[^\w.\- ]/g, "_").slice(0, 80);
      }
    } else {
      const body = await safeReadJson<{
        rawText?: unknown;
        fileName?: unknown;
      }>(request);
      if (!body) {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
      }
      rawText = String(body.rawText || "").slice(0, MAX_TEXT_CHARS);
      fileName =
        typeof body.fileName === "string"
          ? body.fileName.replace(/[^\w.\- ]/g, "_").slice(0, 80)
          : undefined;
    }

    if (!rawText.trim() && !imageBase64) {
      return NextResponse.json(
        { error: "Please upload a receipt/screenshot or paste SMS/receipt text." },
        { status: 400 }
      );
    }

    const result = await parseReceiptWithAI({ rawText, imageBase64, mimeType, fileName });
    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/parse-receipt error:", err);
    return NextResponse.json({ error: "Failed to parse receipt." }, { status: 500 });
  }
}
