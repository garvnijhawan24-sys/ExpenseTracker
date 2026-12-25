import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { parseVitEmail } from "./vit";
import { signSessionValue, verifySessionValue } from "./security";

export const SESSION_COOKIE_NAME = "nexus_session";
const MAX_AGE_SECS = 60 * 60 * 24 * 30; // 30 days

export async function getSessionEmail(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const verifiedEmail = verifySessionValue(raw);
  if (!verifiedEmail) return null;

  const parsed = parseVitEmail(verifiedEmail);
  return parsed ? parsed.email : null;
}

export function attachSessionCookie(
  response: NextResponse,
  vitEmail: string,
  request?: Request
): void {
  const signed = signSessionValue(vitEmail, MAX_AGE_SECS);
  const forwardedProto = request?.headers.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" ||
    Boolean(request?.url.startsWith("https://")) ||
    process.env.FORCE_SECURE_COOKIES === "true";

  response.cookies.set(SESSION_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: MAX_AGE_SECS,
  });
}

export function clearSessionCookie(response: NextResponse, request?: Request): void {
  const forwardedProto = request?.headers.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" ||
    Boolean(request?.url.startsWith("https://")) ||
    process.env.FORCE_SECURE_COOKIES === "true";

  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
}
