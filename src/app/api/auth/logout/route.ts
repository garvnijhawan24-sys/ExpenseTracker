import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { isSameOriginOrLocal } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response, request);
  return response;
}
