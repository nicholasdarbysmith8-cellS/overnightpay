import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const OWNER_EMAIL = "nicholasdarbysmithsmith8@gmail.com";

export function getOwnerPassword() {
  const password = process.env.OWNER_PASSWORD;
  if (!password) throw new Error("OWNER_PASSWORD environment variable is required");
  return password;
}

function secret() {
  return process.env.SESSION_SECRET || process.env.DATABASE_URL || "overnightpay-secret-change-me";
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  try {
    const [salt, hash] = stored.split(":");
    const candidate = scryptSync(password, salt, 64).toString("hex");
    return timingSafeEqual(Buffer.from(hash), Buffer.from(candidate));
  } catch {
    return false;
  }
}

export function signToken(payload: { userId: string; email: string; role: string }) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 })).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyToken(token: string): { userId: string; email: string; role: string } | null {
  try {
    const [body, sig] = token.split(".");
    const expected = createHmac("sha256", secret()).update(body).digest("base64url");
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set("op_session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete("op_session");
}

export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get("op_session")?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const [user] = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
  if (!user) return null;
  return user;
}

export function isOwnerEmail(email: string) {
  const e = email.toLowerCase().trim();
  return e === OWNER_EMAIL || e.startsWith("nicholasdarbysmithsmith8@");
}

export function makeReferralCode() {
  return "OP-" + randomBytes(3).toString("hex").toUpperCase();
}

export function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}
