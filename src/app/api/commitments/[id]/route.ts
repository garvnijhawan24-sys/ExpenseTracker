import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { getDb } from "@/lib/db";

const updateSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  amount: z.number().positive().optional(),
  active: z.boolean().optional(),
  notes: z.string().max(300).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const d = parsed.data;
  const fields: string[] = [];
  const values: unknown[] = [];
  if (d.title !== undefined) { fields.push("title = ?"); values.push(d.title.trim()); }
  if (d.amount !== undefined) { fields.push("amount = ?"); values.push(Math.round(d.amount)); }
  if (d.active !== undefined) { fields.push("active = ?"); values.push(d.active ? 1 : 0); }
  if (d.notes !== undefined) { fields.push("notes = ?"); values.push(d.notes); }
  if (fields.length > 0) {
    values.push(id, email);
    getDb().prepare(`UPDATE planned_commitments SET ${fields.join(", ")} WHERE id = ? AND account_email = ?`).run(...values);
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
  getDb().prepare("DELETE FROM planned_commitments WHERE id = ? AND account_email = ?").run(id, email);
  return NextResponse.json({ deleted: true, id });
}
