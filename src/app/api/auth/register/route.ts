import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, signToken, setSessionCookie, makeReferralCode, isOwnerEmail } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

export async function POST(req: NextRequest) {
  await ensureSeed();
  const { name, email, password, referralCode } = await req.json();
  const cleanEmail = String(email || "").toLowerCase().trim();
  if (!name || !cleanEmail.includes("@") || !password || password.length < 6) {
    return NextResponse.json({ error: "Name, valid email and password (6+ chars) required" }, { status: 400 });
  }
  const [exists] = await db.select().from(users).where(eq(users.email, cleanEmail)).limit(1);
  if (exists) return NextResponse.json({ error: "Account already exists. Please log in." }, { status: 409 });

  let referredBy: string | null = null;
  if (referralCode) {
    const [ref] = await db.select().from(users).where(eq(users.referralCode, String(referralCode).toUpperCase().trim())).limit(1);
    if (ref) referredBy = ref.referralCode;
  }

  const role = isOwnerEmail(cleanEmail) ? "admin" : "user";
  const [user] = await db.insert(users).values({
    name: String(name).trim(),
    email: cleanEmail,
    passwordHash: hashPassword(password),
    role,
    referralCode: makeReferralCode(),
    referredBy,
    payoutEmail: cleanEmail,
    balanceCents: 500, // $5 welcome bonus
  }).returning();

  // welcome bonus transaction
  const { transactions } = await import("@/db/schema");
  await db.insert(transactions).values({ userId: user.id, type: "bonus", amountCents: 500, note: "Welcome bonus — start earning tonight" });

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  await setSessionCookie(token);
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, balanceCents: user.balanceCents, referralCode: user.referralCode } });
}
