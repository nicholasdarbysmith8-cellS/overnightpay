import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, tasks, transactions, withdrawals, siteSettings } from "@/db/schema";
import { count, sql, desc, eq } from "drizzle-orm";
import { ensureSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeed();
  const [u] = await db.select({ n: count() }).from(users);
  const [t] = await db.select({ n: count() }).from(tasks).where(eq(tasks.status, "active"));
  const [earned] = await db.select({ sum: sql<number>`coalesce(sum(${users.totalEarnedCents}),0)` }).from(users);
  const [paidOut] = await db.select({ sum: sql<number>`coalesce(sum(${withdrawals.amountCents}),0)` }).from(withdrawals).where(eq(withdrawals.status, "paid"));
  const [settings] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  const recent = await db.select({ amountCents: transactions.amountCents, type: transactions.type, createdAt: transactions.createdAt }).from(transactions).where(eq(transactions.type, "earning")).orderBy(desc(transactions.createdAt)).limit(8);

  return NextResponse.json({
    users: u.n,
    tasks: t.n,
    totalEarnedCents: Number(earned.sum || 0),
    totalPaidCents: Number(paidOut.sum || 0),
    recent,
    paypalMeUrl: settings?.paypalMeUrl || null,
  });
}
