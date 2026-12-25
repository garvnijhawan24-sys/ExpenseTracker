import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { getDb, listExpenses } from "@/lib/db";
import { todayISO } from "@/lib/format";
import { isSameOriginOrLocal, safeReadJson } from "@/lib/security";

export const dynamic = "force-dynamic";

const createExpenseSchema = z.object({
  merchant: z.string().min(1).max(120),
  amount: z.number().positive(),
  category: z.enum(EXPENSE_CATEGORIES as [string, ...string[]]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS as [string, ...string[]]).optional(),
  source: z.enum(["receipt", "screenshot", "sms", "manual"]).optional(),
  notes: z.string().max(400).optional(),
  items: z
    .array(
      z.object({
        name: z.string(),
        price: z.number(),
        qty: z.number().optional(),
      })
    )
    .optional(),
  isRecurring: z.boolean().optional(),
  confidence: z.number().min(0).max(1).optional(),
  deliveryFee: z.number().min(0).optional(),
});

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(listExpenses(getDb(), email));
  } catch (err) {
    console.error("GET /api/expenses error:", err);
    return NextResponse.json({ error: "Failed to load expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await safeReadJson(request);
    if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    const parsed = createExpenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid expense payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const db = getDb();
    const id = `exp-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const data = parsed.data;

    db.prepare(
      `INSERT INTO expenses (id, account_email, merchant, amount, category, date, payment_method, source, notes, items, is_recurring, confidence, delivery_fee, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      email,
      data.merchant.trim(),
      Math.round(data.amount),
      data.category,
      data.date || todayISO(),
      data.paymentMethod || "UPI (GPay)",
      data.source || "manual",
      (data.notes || "").trim(),
      JSON.stringify(data.items || []),
      data.isRecurring ? 1 : 0,
      data.confidence ?? null,
      Math.round(data.deliveryFee || 0),
      now
    );
    return NextResponse.json({ id, created: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/expenses error:", err);
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}
