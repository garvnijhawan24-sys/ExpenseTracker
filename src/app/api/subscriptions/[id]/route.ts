import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { getDb } from "@/lib/db";

const updateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  amount: z.number().positive().optional(),
  cycle: z.enum(["monthly", "quarterly", "yearly"]).optional(),
  nextBillingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(["active", "paused", "cancel_soon"]).optional(),
  studentTip: z.string().max(400).optional(),
  potentialMonthlySaving: z.number().min(0).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });

  const db = getDb();
  const d = parsed.data;
  const fields: string[] = [];
  const values: unknown[] = [];
  if (d.name !== undefined) { fields.push("name = ?"); values.push(d.name.trim()); }
  if (d.amount !== undefined) { fields.push("amount = ?"); values.push(Math.round(d.amount)); }
  if (d.cycle !== undefined) { fields.push("cycle = ?"); values.push(d.cycle); }
  if (d.nextBillingDate !== undefined) { fields.push("next_billing_date = ?"); values.push(d.nextBillingDate); }
  if (d.status !== undefined) { fields.push("status = ?"); values.push(d.status); }
  if (d.studentTip !== undefined) { fields.push("student_tip = ?"); values.push(d.studentTip); }
  if (d.potentialMonthlySaving !== undefined) { fields.push("potential_monthly_saving = ?"); values.push(Math.round(d.potentialMonthlySaving)); }

  if (fields.length > 0) {
    values.push(id, email);
    db.prepare(`UPDATE subscriptions SET ${fields.join(", ")} WHERE id = ? AND account_email = ?`).run(...values);
  }
  return NextResponse.json({ updated: true, id });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  getDb().prepare("DELETE FROM subscriptions WHERE id = ? AND account_email = ?").run(id, email);
  return NextResponse.json({ deleted: true, id });
}
