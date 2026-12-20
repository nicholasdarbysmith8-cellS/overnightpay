import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, signToken, setSessionCookie, isOwnerEmail } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

export async function POST(req: NextRequest) {
  await ensureSeed();
  const { email, password } = await req.json();
  const cleanEmail = String(email || "").toLowerCase().trim();
  const [user] = await db.select().from(users).where(eq(users.email, cleanEmail)).limit(1);
  if (!user || !verifyPassword(String(password || ""), user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  // auto-promote owner
  let role = user.role;
  if (isOwnerEmail(user.email) && role !== "admin") {
    await db.update(users).set({ role: "admin" }).where(eq(users.id, user.id));
    role = "admin";
  }
  const token = signToken({ userId: user.id, email: user.email, role });
  await setSessionCookie(token);
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role, balanceCents: user.balanceCents, referralCode: user.referralCode } });
}
