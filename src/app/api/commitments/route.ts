import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { getDb, listPlannedCommitments } from "@/lib/db";
import { daysFromNowISO } from "@/lib/format";

export const dynamic = "force-dynamic";

const schema = z.object({
  title: z.string().min(1).max(120),
  amount: z.number().positive(),
  category: z.enum(["Trip", "Academics", "Event", "Gift", "Travel", "Other"]).default("Trip"),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  active: z.boolean().default(true),
  notes: z.string().max(300).optional(),
});

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(listPlannedCommitments(getDb(), email));
}

export async function POST(request: Request) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid planned commitment" }, { status: 400 });
  const d = parsed.data;
  const id = `plan-${crypto.randomUUID().slice(0, 8)}`;
  getDb()
    .prepare(
      `INSERT INTO planned_commitments (id, account_email, title, amount, category, target_date, active, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(id, email, d.title.trim(), Math.round(d.amount), d.category, d.targetDate || daysFromNowISO(10), d.active ? 1 : 0, (d.notes || "").trim(), new Date().toISOString());
  return NextResponse.json({ id, created: true }, { status: 201 });
}
