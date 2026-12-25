import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { getDb, listAlternatives, listExpenses, listSubscriptions } from "@/lib/db";
import { generateAISavingsPlan } from "@/lib/gemini";
import { checkRateLimit, isSameOriginOrLocal } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    suggestions: listAlternatives(getDb(), email),
    geminiConfigured: (process.env.GEMINI_API_KEY || "").trim().length > 0,
  });
}

export async function POST(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rl = checkRateLimit(`coach:${email}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Please wait a moment before refreshing AI tips again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSecs) } }
    );
  }
  const db = getDb();
  const expenses = listExpenses(db, email);
  const subscriptions = listSubscriptions(db, email);
  const { mode, suggestions } = await generateAISavingsPlan(expenses, subscriptions);

  const now = new Date().toISOString();
  db.prepare("DELETE FROM alternatives WHERE account_email = ? AND accepted = 0").run(email);
  const insert = db.prepare(
    `INSERT INTO alternatives (id, account_email, title, category, current_habit, current_monthly_cost, suggested_alternative, estimated_monthly_cost, monthly_savings, difficulty, accepted, source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
  );
  const existingTitles = new Set(listAlternatives(db, email).map((a) => a.title.toLowerCase()));
  suggestions.forEach((s) => {
    if (!existingTitles.has(s.title.toLowerCase())) {
      insert.run(
        `alt-${crypto.randomUUID().slice(0, 8)}`,
        email,
        s.title,
        s.category,
        s.currentHabit,
        s.currentMonthlyCost,
        s.suggestedAlternative,
        s.estimatedMonthlyCost,
        s.monthlySavings,
        s.difficulty,
        s.source,
        now
      );
    }
  });
  return NextResponse.json({ mode, suggestions: listAlternatives(db, email) });
}
