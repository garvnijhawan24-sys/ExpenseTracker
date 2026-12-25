import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SECRET_FILE = path.join(process.cwd(), "data", ".session-secret");

declare global {
  // eslint-disable-next-line no-var
  var __nexusSessionSecret: string | undefined;
  // eslint-disable-next-line no-var
  var __nexusRateLimitMap: Map<string, number[]> | undefined;
}

export function getSessionSecret(): string {
  const fromEnv = (process.env.SESSION_SECRET || "").trim();
  if (fromEnv.length >= 24) return fromEnv;

  if (global.__nexusSessionSecret) return global.__nexusSessionSecret;

  try {
    const dir = path.dirname(SECRET_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, "utf8").trim();
      if (existing.length >= 32) {
        global.__nexusSessionSecret = existing;
        return existing;
      }
    }
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
    global.__nexusSessionSecret = generated;
    return generated;
  } catch {
    // Last-resort ephemeral secret for read-only environments
    const ephemeral = crypto.randomBytes(32).toString("hex");
    global.__nexusSessionSecret = ephemeral;
    return ephemeral;
  }
}

export function signSessionValue(email: string, ttlSeconds = 60 * 60 * 24 * 30): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = Buffer.from(JSON.stringify({ e: email.toLowerCase(), exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionValue(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      e?: unknown;
      exp?: unknown;
    };
    if (typeof decoded.e !== "string" || typeof decoded.exp !== "number") return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded.e;
  } catch {
    return null;
  }
}

// Lightweight sliding-window in-memory rate limiter
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSecs: number } {
  if (!global.__nexusRateLimitMap) {
    global.__nexusRateLimitMap = new Map();
  }
  const store = global.__nexusRateLimitMap;
  const now = Date.now();
  const windowStart = now - windowMs;

  // Periodic cleanup if map grows large
  if (store.size > 500) {
    for (const [k, timestamps] of store.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) store.delete(k);
      else store.set(k, fresh);
    }
  }

  const hits = (store.get(key) || []).filter((t) => t > windowStart);
  if (hits.length >= maxRequests) {
    const oldest = hits[0] || now;
    const retryAfterSecs = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, hits);
    return { allowed: false, retryAfterSecs };
  }

  hits.push(now);
  store.set(key, hits);
  return { allowed: true, retryAfterSecs: 0 };
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 64);
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "local";
}

// Validate uploaded image magic bytes instead of trusting Content-Type alone
export function detectImageMimeFromBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return "image/gif";
  }
  // WebP: RIFF....WEBP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

// Prevent CSV formula injection (=, +, -, @, \t, \r)
export function csvSafeCell(value: string | number): string {
  const raw = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export async function safeReadJson<T = Record<string, unknown>>(
  request: Request
): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function isSameOriginOrLocal(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser / curl / same-origin navigation
  const host = request.headers.get("host");
  if (!host) return true;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}
