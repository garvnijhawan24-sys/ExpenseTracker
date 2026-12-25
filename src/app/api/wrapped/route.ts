import { NextResponse } from "next/server";
import { buildWrappedSummary } from "@/lib/analytics";
import { getSessionEmail } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(buildWrappedSummary(email));
}
