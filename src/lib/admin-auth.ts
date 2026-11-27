import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "thiepmoi_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAdminPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || "202688";
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    `${getAdminPasscode()}::thiepmoi-local-session-secret`
  );
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyAdminPasscode(candidate: string): boolean {
  const expected = getAdminPasscode();
  return timingSafeEqual(sha256Buffer(candidate), sha256Buffer(expected));
}

function signExpiry(expiresAtMs: number): string {
  return createHmac("sha256", getSessionSecret())
    .update(String(expiresAtMs))
    .digest("hex");
}

export function createSessionToken(): { token: string; expiresAtMs: number } {
  const expiresAtMs = Date.now() + SESSION_TTL_MS;
  const signature = signExpiry(expiresAtMs);
  return {
    token: `${expiresAtMs}.${signature}`,
    expiresAtMs,
  };
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const expiresAtMs = Number(parts[0]);
  const providedSig = parts[1];
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now()) {
    return false;
  }

  const expectedSig = signExpiry(expiresAtMs);
  if (providedSig.length !== expectedSig.length) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(providedSig, "utf8"),
    Buffer.from(expectedSig, "utf8")
  );
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isHttpsRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) {
    return proto.split(",")[0]?.trim() === "https";
  }
  return request.url.startsWith("https://");
}
