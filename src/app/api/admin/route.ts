import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, tasks, taskCompletions, transactions, withdrawals, siteSettings } from "@/db/schema";
import { eq, desc, sql, count } from "drizzle-orm";
import { getCurrentUser, OWNER_EMAIL } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

function normalizePaypalMeUrl(value: unknown) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  if (url.protocol !== "https:" || !/(^|\.)paypal\.me$/i.test(url.hostname)) {
    throw new Error("Use a valid https://paypal.me/yourname link");
  }
  return url.toString();
}

export async function GET() {
  await ensureSeed();
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only — sign in as nicholasdarbysmithsmith8@gmail.com" }, { status: 403 });

  const [userCount] = await db.select({ n: count() }).from(users);
  const [taskCount] = await db.select({ n: count() }).from(tasks);
  const [pendingCompletions] = await db.select({ n: count() }).from(taskCompletions).where(eq(taskCompletions.status, "pending"));
  const [pendingWithdrawals] = await db.select({ n: count() }).from(withdrawals).where(eq(withdrawals.status, "pending"));
  const [totalPaid] = await db.select({ sum: sql<number>`coalesce(sum(${users.totalEarnedCents}),0)` }).from(users);

  const allUsers = await db.select().from(users).orderBy(desc(users.createdAt)).limit(100);
  const allTasks = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  const completions = await db.select({ completion: taskCompletions, userEmail: users.email, userName: users.name, taskTitle: tasks.title }).from(taskCompletions).innerJoin(users, eq(taskCompletions.userId, users.id)).innerJoin(tasks, eq(taskCompletions.taskId, tasks.id)).orderBy(desc(taskCompletions.createdAt)).limit(50);
  const wds = await db.select({ withdrawal: withdrawals, userEmail: users.email, userName: users.name }).from(withdrawals).innerJoin(users, eq(withdrawals.userId, users.id)).orderBy(desc(withdrawals.createdAt)).limit(50);
  const [settings] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);

  return NextResponse.json({
    stats: { users: userCount.n, tasks: taskCount.n, pendingCompletions: pendingCompletions.n, pendingWithdrawals: pendingWithdrawals.n, totalPaidCents: Number(totalPaid.sum || 0), ownerEmail: OWNER_EMAIL },
    users: allUsers.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, balanceCents: u.balanceCents, totalEarnedCents: u.totalEarnedCents, referralCode: u.referralCode, createdAt: u.createdAt })),
    tasks: allTasks,
    completions,
    withdrawals: wds,
    settings,
  });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await req.json();

  if (body.action === "reviewCompletion") {
    const { id, status } = body;
    const [c] = await db.select().from(taskCompletions).where(eq(taskCompletions.id, id)).limit(1);
    if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.update(taskCompletions).set({ status, reviewedAt: new Date() }).where(eq(taskCompletions.id, id));
    if (status === "approved") {
      await db.update(users).set({ balanceCents: sql`${users.balanceCents} + ${c.rewardCents}`, totalEarnedCents: sql`${users.totalEarnedCents} + ${c.rewardCents}` }).where(eq(users.id, c.userId));
      await db.insert(transactions).values({ userId: c.userId, type: "earning", amountCents: c.rewardCents, note: "Task approved by admin" });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "reviewWithdrawal") {
    const { id, status } = body;
    const [w] = await db.select().from(withdrawals).where(eq(withdrawals.id, id)).limit(1);
    if (!w) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.update(withdrawals).set({ status, reviewedAt: new Date() }).where(eq(withdrawals.id, id));
    if (status === "rejected") {
      await db.update(users).set({ balanceCents: sql`${users.balanceCents} + ${w.amountCents}` }).where(eq(users.id, w.userId));
    }
    await db.update(transactions).set({ status }).where(eq(transactions.userId, w.userId));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "updateSettings") {
    let paypalMeUrl: string | null = null;
    try {
      paypalMeUrl = normalizePaypalMeUrl(body.paypalMeUrl);
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid PayPal.me link" }, { status: 400 });
    }
    await db.update(siteSettings).set({
      platformFeePct: Number(body.platformFeePct ?? 15),
      minWithdrawalCents: Number(body.minWithdrawalCents ?? 1000),
      isLive: Boolean(body.isLive ?? true),
      paypalMeUrl,
      updatedAt: new Date(),
    }).where(eq(siteSettings.id, 1));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "creditUser") {
    const { userId, amountCents, note } = body;
    await db.update(users).set({ balanceCents: sql`${users.balanceCents} + ${Number(amountCents)}`, totalEarnedCents: sql`${users.totalEarnedCents} + ${Number(amountCents)}` }).where(eq(users.id, userId));
    await db.insert(transactions).values({ userId, type: "bonus", amountCents: Number(amountCents), note: String(note || "Admin bonus") });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
