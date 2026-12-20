import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks, taskCompletions, users, transactions } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in required" }, { status: 401 });
  const { id } = await params;
  const { proof } = await req.json().catch(() => ({ proof: "" }));

  const [task] = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  if (!task || task.status !== "active") return NextResponse.json({ error: "Task not available" }, { status: 404 });

  const [existing] = await db.select().from(taskCompletions).where(and(eq(taskCompletions.userId, user.id), eq(taskCompletions.taskId, id))).limit(1);
  if (existing) return NextResponse.json({ error: "You already submitted this task" }, { status: 409 });

  // Night bonus: 2x between midnight and 6am
  const hour = new Date().getHours();
  const isNight = hour >= 0 && hour < 6;
  const reward = isNight && task.title.toLowerCase().includes("night") ? task.rewardCents * 2 : task.rewardCents;

  const [completion] = await db.insert(taskCompletions).values({
    userId: user.id,
    taskId: id,
    proof: String(proof || "Submitted via dashboard"),
    rewardCents: reward,
    status: "pending",
  }).returning();

  await db.update(tasks).set({ completionsCount: sql`${tasks.completionsCount} + 1` }).where(eq(tasks.id, id));

  // Auto-approve Easy tasks instantly for overnight earning feel; others pending review
  if (task.difficulty === "Easy") {
    await db.update(taskCompletions).set({ status: "approved", reviewedAt: new Date() }).where(eq(taskCompletions.id, completion.id));
    await db.update(users).set({
      balanceCents: sql`${users.balanceCents} + ${reward}`,
      totalEarnedCents: sql`${users.totalEarnedCents} + ${reward}`,
    }).where(eq(users.id, user.id));
    await db.insert(transactions).values({ userId: user.id, type: "earning", amountCents: reward, note: task.title + (isNight ? " (Night 2x bonus)" : "") });

    // referral commission 10%
    if (user.referredBy) {
      const [referrer] = await db.select().from(users).where(eq(users.referralCode, user.referredBy)).limit(1);
      if (referrer) {
        const commission = Math.round(reward * 0.1);
        await db.update(users).set({ balanceCents: sql`${users.balanceCents} + ${commission}`, totalEarnedCents: sql`${users.totalEarnedCents} + ${commission}` }).where(eq(users.id, referrer.id));
        await db.insert(transactions).values({ userId: referrer.id, type: "referral", amountCents: commission, note: `Referral commission from ${user.email}` });
      }
    }
    return NextResponse.json({ completion: { ...completion, status: "approved" }, reward, autoApproved: true });
  }

  return NextResponse.json({ completion, reward, autoApproved: false });
}
