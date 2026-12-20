import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, withdrawals, users, taskCompletions, tasks } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

export async function GET() {
  await ensureSeed();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in required" }, { status: 401 });
  const txs = await db.select().from(transactions).where(eq(transactions.userId, user.id)).orderBy(desc(transactions.createdAt)).limit(50);
  const wds = await db.select().from(withdrawals).where(eq(withdrawals.userId, user.id)).orderBy(desc(withdrawals.createdAt)).limit(20);
  const completions = await db.select({ completion: taskCompletions, taskTitle: tasks.title }).from(taskCompletions).innerJoin(tasks, eq(taskCompletions.taskId, tasks.id)).where(eq(taskCompletions.userId, user.id)).orderBy(desc(taskCompletions.createdAt)).limit(30);
  const referrals = await db.select().from(users).where(eq(users.referredBy, user.referralCode)).orderBy(desc(users.createdAt));
  return NextResponse.json({ transactions: txs, withdrawals: wds, completions, referrals, user: { balanceCents: user.balanceCents, totalEarnedCents: user.totalEarnedCents, referralCode: user.referralCode, payoutEmail: user.payoutEmail, payoutMethod: user.payoutMethod } });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in required" }, { status: 401 });
  const body = await req.json();

  if (body.action === "withdraw") {
    const amount = Number(body.amountCents);
    const destination = String(body.destination || user.payoutEmail || user.email);
    const method = String(body.method || "PayPal");
    if (!amount || amount < 1000) return NextResponse.json({ error: "Minimum withdrawal is $10.00" }, { status: 400 });
    if (amount > user.balanceCents) return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    await db.update(users).set({ balanceCents: sql`${users.balanceCents} - ${amount}`, payoutEmail: destination, payoutMethod: method }).where(eq(users.id, user.id));
    const [wd] = await db.insert(withdrawals).values({ userId: user.id, amountCents: amount, method, destination }).returning();
    await db.insert(transactions).values({ userId: user.id, type: "withdrawal", amountCents: -amount, status: "pending", note: `Withdrawal to ${destination} via ${method}` });
    return NextResponse.json({ withdrawal: wd });
  }

  if (body.action === "updatePayout") {
    await db.update(users).set({ payoutEmail: String(body.payoutEmail), payoutMethod: String(body.payoutMethod) }).where(eq(users.id, user.id));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
