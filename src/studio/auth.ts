// Single-user password login. STUDIO_PASSWORD lives in Vercel environment variables.
import crypto from "node:crypto";

export const SESSION_COOKIE = "studio_session";

function secret(): string | undefined {
  return process.env.STUDIO_PASSWORD || (import.meta.env as any).STUDIO_PASSWORD;
}

export function passwordConfigured(): boolean {
  return Boolean(secret());
}

function token(): string {
  return crypto.createHmac("sha256", secret() as string).update("content-studio-session-v1").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function checkPassword(input: string): boolean {
  const s = secret();
  return Boolean(s) && safeEqual(input || "", s as string);
}

export function sessionValue(): string {
  return token();
}

export function isAuthed(cookieValue: string | undefined): boolean {
  if (!secret() || !cookieValue) return false;
  return safeEqual(cookieValue, token());
}
