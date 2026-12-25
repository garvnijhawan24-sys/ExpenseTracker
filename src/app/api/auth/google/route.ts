import { NextResponse } from "next/server";
import { attachSessionCookie } from "@/lib/auth";
import { ensureAccount, getDb } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  isSameOriginOrLocal,
  safeReadJson,
} from "@/lib/security";
import { parseVitEmail } from "@/lib/vit";

export const dynamic = "force-dynamic";

interface GoogleTokenInfo {
  aud?: string;
  email?: string;
  email_verified?: string | boolean;
  hd?: string;
  given_name?: string;
  name?: string;
  sub?: string;
  exp?: string;
}

export async function POST(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`google-auth:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSecs) } }
    );
  }

  const clientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();
  if (!clientId) {
    return NextResponse.json(
      { error: "Google Sign-In is not configured on this server." },
      { status: 503 }
    );
  }

  try {
    const body = await safeReadJson<{ credential?: unknown; seedDemoData?: unknown }>(request);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const credential = String(body.credential || "").trim();
    const seedDemoData = body.seedDemoData !== false;

    if (!credential || credential.length > 4096) {
      return NextResponse.json({ error: "Missing or malformed Google ID token." }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    let verifyRes: Response;
    try {
      verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
        { cache: "no-store", signal: controller.signal }
      );
    } finally {
      clearTimeout(timeout);
    }

    if (!verifyRes.ok) {
      return NextResponse.json(
        { error: "Google token verification failed. Please try again." },
        { status: 401 }
      );
    }

    const info = (await verifyRes.json()) as GoogleTokenInfo;

    if (info.aud !== clientId) {
      return NextResponse.json({ error: "Google token audience mismatch." }, { status: 401 });
    }

    const isVerified = info.email_verified === true || info.email_verified === "true";
    if (!isVerified || !info.email) {
      return NextResponse.json(
        { error: "Google account email is not verified." },
        { status: 401 }
      );
    }

    if (info.exp && Number(info.exp) < Math.floor(Date.now() / 1000)) {
      return NextResponse.json({ error: "Google sign-in token expired." }, { status: 401 });
    }

    const emailLower = info.email.toLowerCase();
    if (info.hd !== "vitstudent.ac.in" && !emailLower.endsWith("@vitstudent.ac.in")) {
      return NextResponse.json(
        { error: "Please select your @vitstudent.ac.in Google account." },
        { status: 403 }
      );
    }

    const parsed = parseVitEmail(emailLower);
    if (!parsed) {
      return NextResponse.json(
        {
          error:
            "Account does not match the VIT student batch format (name.surname202x@vitstudent.ac.in).",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const { created, account } = ensureAccount(db, parsed, { seedDemoData });

    const response = NextResponse.json({
      authenticated: true,
      created,
      provider: "google",
      account,
    });
    attachSessionCookie(response, parsed.email, request);
    return response;
  } catch (err) {
    console.error("POST /api/auth/google error:", err);
    return NextResponse.json({ error: "Failed to verify Google sign-in." }, { status: 500 });
  }
}
