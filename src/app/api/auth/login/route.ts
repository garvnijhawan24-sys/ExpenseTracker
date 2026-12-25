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

export async function POST(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSecs) } }
    );
  }

  try {
    const body = await safeReadJson<{ vitEmail?: unknown; seedDemoData?: unknown }>(request);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const rawEmail = String(body.vitEmail || "").slice(0, 120);
    const seedDemoData = body.seedDemoData !== false;

    const parsed = parseVitEmail(rawEmail);
    if (!parsed) {
      return NextResponse.json(
        {
          error:
            "Invalid format. Please use name.surname202x@vitstudent.ac.in (e.g., aarav.sharma2024@vitstudent.ac.in).",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const { created, account } = ensureAccount(db, parsed, { seedDemoData });

    const response = NextResponse.json({
      authenticated: true,
      created,
      account,
    });
    attachSessionCookie(response, parsed.email, request);
    return response;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json({ error: "Failed to sign in" }, { status: 500 });
  }
}
