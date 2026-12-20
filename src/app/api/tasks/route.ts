import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks, taskCompletions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

export async function GET() {
  await ensureSeed();
  const user = await getCurrentUser();
  const all = await db.select().from(tasks).where(eq(tasks.status, "active")).orderBy(desc(tasks.createdAt));
  let myCompletions: { taskId: string; status: string }[] = [];
  if (user) {
    myCompletions = await db.select({ taskId: taskCompletions.taskId, status: taskCompletions.status }).from(taskCompletions).where(eq(taskCompletions.userId, user.id));
  }
  const doneMap = new Map(myCompletions.map((c) => [c.taskId, c.status]));
  return NextResponse.json({ tasks: all.map((t) => ({ ...t, myStatus: doneMap.get(t.id) || null })) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await req.json();
  if (!body.title || !body.rewardCents) return NextResponse.json({ error: "Title and reward required" }, { status: 400 });
  const [task] = await db.insert(tasks).values({
    title: String(body.title),
    description: String(body.description || ""),
    category: String(body.category || "General"),
    rewardCents: Number(body.rewardCents),
    durationMin: Number(body.durationMin || 10),
    difficulty: String(body.difficulty || "Easy"),
    slots: Number(body.slots || 100),
  }).returning();
  return NextResponse.json({ task });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { id } = await req.json();
  await db.update(tasks).set({ status: "paused" }).where(eq(tasks.id, id));
  return NextResponse.json({ ok: true });
}
