import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { getDb, listSubscriptions } from "@/lib/db";
import { daysFromNowISO } from "@/lib/format";

export const dynamic = "force-dynamic";

const subSchema = z.object({
  name: z.string().min(1).max(120),
  amount: z.number().positive(),
  cycle: z.enum(["monthly", "quarterly", "yearly"]).default("monthly"),
  nextBillingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  category: z.enum(EXPENSE_CATEGORIES as [string, ...string[]]).default("Subscriptions"),
  status: z.enum(["active", "paused", "cancel_soon"]).default("active"),
  paymentMethod: z.enum(PAYMENT_METHODS as [string, ...string[]]).default("UPI (GPay)"),
  studentTip: z.string().max(400).optional(),
  potentialMonthlySaving: z.number().min(0).optional(),
});

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(listSubscriptions(getDb(), email));
}

export async function POST(request: Request) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const parsed = subSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid subscription payload" }, { status: 400 });
    }
    const id = `sub-${crypto.randomUUID().slice(0, 8)}`;
    const d = parsed.data;
    const now = new Date().toISOString();

    getDb()
      .prepare(
        `INSERT INTO subscriptions (id, account_email, name, amount, cycle, next_billing_date, category, status, payment_method, student_tip, potential_monthly_saving, last_used_days_ago, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        email,
        d.name.trim(),
        Math.round(d.amount),
        d.cycle,
        d.nextBillingDate || daysFromNowISO(30),
        d.category,
        d.status,
        d.paymentMethod,
        d.studentTip || `Check SheerID with ${email} for student pricing or annual savings.`,
        Math.round(d.potentialMonthlySaving || 0),
        0,
        now
      );

    return NextResponse.json({ id, created: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/subscriptions error:", err);
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}
