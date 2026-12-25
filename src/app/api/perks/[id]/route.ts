import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { getDb } from "@/lib/db";

const schema = z.object({ claimed: z.boolean() });

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  getDb()
    .prepare("UPDATE student_perks SET claimed = ? WHERE perk_id = ? AND account_email = ?")
    .run(parsed.data.claimed ? 1 : 0, id, email);
  return NextResponse.json({ updated: true, id, claimed: parsed.data.claimed });
}
