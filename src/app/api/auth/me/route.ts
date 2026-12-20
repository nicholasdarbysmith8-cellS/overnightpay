import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";
export async function GET() {
  await ensureSeed();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, balanceCents: user.balanceCents, totalEarnedCents: user.totalEarnedCents, referralCode: user.referralCode, referredBy: user.referredBy, payoutEmail: user.payoutEmail, payoutMethod: user.payoutMethod, createdAt: user.createdAt } });
}
