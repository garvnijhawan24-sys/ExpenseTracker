import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { getDb, listStudentPerks } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(listStudentPerks(getDb(), email));
}
