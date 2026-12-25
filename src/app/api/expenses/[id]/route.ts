import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { getDb } from "@/lib/db";

const updateSchema = z.object({
  merchant: z.string().min(1).max(120).optional(),
  amount: z.number().positive().optional(),
  category: z.enum(EXPENSE_CATEGORIES as [string, ...string[]]).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS as [string, ...string[]]).optional(),
  notes: z.string().max(400).optional(),
  deliveryFee: z.number().min(0).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }
    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM expenses WHERE id = ? AND account_email = ?")
      .get(id, email);
    if (!existing) return NextResponse.json({ error: "Expense not found" }, { status: 404 });

    const d = parsed.data;
    const fields: string[] = [];
    const values: unknown[] = [];
    if (d.merchant !== undefined) { fields.push("merchant = ?"); values.push(d.merchant.trim()); }
    if (d.amount !== undefined) { fields.push("amount = ?"); values.push(Math.round(d.amount)); }
    if (d.category !== undefined) { fields.push("category = ?"); values.push(d.category); }
    if (d.date !== undefined) { fields.push("date = ?"); values.push(d.date); }
    if (d.paymentMethod !== undefined) { fields.push("payment_method = ?"); values.push(d.paymentMethod); }
    if (d.notes !== undefined) { fields.push("notes = ?"); values.push(d.notes); }
    if (d.deliveryFee !== undefined) { fields.push("delivery_fee = ?"); values.push(Math.round(d.deliveryFee)); }
    if (fields.length > 0) {
      values.push(id, email);
      db.prepare(`UPDATE expenses SET ${fields.join(", ")} WHERE id = ? AND account_email = ?`).run(...values);
    }
    return NextResponse.json({ updated: true, id });
  } catch (err) {
    console.error("PATCH /api/expenses/[id] error:", err);
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await context.params;
    getDb().prepare("DELETE FROM expenses WHERE id = ? AND account_email = ?").run(id, email);
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /api/expenses/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
