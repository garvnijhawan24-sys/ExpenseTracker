import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { getDb, getSettings, seedAccountData } from "@/lib/db";
import { isSameOriginOrLocal, safeReadJson } from "@/lib/security";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  studentName: z.string().min(1).max(60).optional(),
  campus: z.string().min(1).max(80).optional(),
  currency: z.enum(["INR", "USD", "EUR"]).optional(),
  monthlyBudget: z.number().min(0).optional(),
  emergencyBuffer: z.number().min(0).optional(),
  emergencyBufferTarget: z.number().min(0).optional(),
  categoryLimits: z.record(z.string(), z.number().min(0)).optional(),
});

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    settings: getSettings(getDb(), email),
    aiMode: {
      geminiConfigured: (process.env.GEMINI_API_KEY || "").trim().length > 0,
      model: (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim(),
    },
  });
}

export async function PATCH(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await safeReadJson(request);
    if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
    }
    const db = getDb();
    const current = getSettings(db, email);
    const d = parsed.data;
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE settings
       SET student_name = ?, campus = ?, currency = ?, monthly_budget = ?, emergency_buffer = ?, emergency_buffer_target = ?, category_limits = ?, updated_at = ?
       WHERE account_email = ?`
    ).run(
      d.studentName ?? current.studentName,
      d.campus ?? current.campus,
      d.currency ?? current.currency,
      d.monthlyBudget !== undefined ? Math.round(d.monthlyBudget) : current.monthlyBudget,
      d.emergencyBuffer !== undefined ? Math.round(d.emergencyBuffer) : current.emergencyBuffer,
      d.emergencyBufferTarget !== undefined ? Math.round(d.emergencyBufferTarget) : current.emergencyBufferTarget,
      JSON.stringify(d.categoryLimits ? { ...current.categoryLimits, ...d.categoryLimits } : current.categoryLimits),
      now,
      email
    );

    if (d.studentName) {
      db.prepare("UPDATE accounts SET student_name = ? WHERE vit_email = ?").run(d.studentName, email);
    }

    return NextResponse.json({ settings: getSettings(db, email), updated: true });
  } catch (err) {
    console.error("PATCH /api/settings error:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await safeReadJson<{ action?: unknown }>(request);
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  const db = getDb();
  if (body.action === "seed") {
    seedAccountData(db, email, true);
    return NextResponse.json({ ok: true, action: "seed" });
  }
  if (body.action === "clear") {
    db.prepare("DELETE FROM expenses WHERE account_email = ?").run(email);
    db.prepare("DELETE FROM subscriptions WHERE account_email = ?").run(email);
    db.prepare("DELETE FROM planned_commitments WHERE account_email = ?").run(email);
    db.prepare("DELETE FROM alternatives WHERE account_email = ?").run(email);
    return NextResponse.json({ ok: true, action: "clear" });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
