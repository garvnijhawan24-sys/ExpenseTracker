import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionEmail } from "@/lib/auth";
import { getDb } from "@/lib/db";

const schema = z.object({ accepted: z.boolean() });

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
    .prepare("UPDATE alternatives SET accepted = ? WHERE id = ? AND account_email = ?")
    .run(parsed.data.accepted ? 1 : 0, id, email);
  return NextResponse.json({ updated: true, id, accepted: parsed.data.accepted });
}
