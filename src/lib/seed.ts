import { db } from "@/db";
import { users, tasks, siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, OWNER_EMAIL, getOwnerPassword, makeReferralCode } from "./auth";

const SEED_TASKS = [
  { title: "Review a product & share honest feedback", description: "Watch the 2-min demo, test the product page and leave a detailed 100+ word review with pros/cons. Screenshot required.", category: "Reviews", rewardCents: 250, durationMin: 15, difficulty: "Easy", slots: 200 },
  { title: "Transcribe 5 minutes of audio", description: "Transcribe the provided audio clip accurately. Upload the .txt file as proof. High accuracy = bonus.", category: "Writing", rewardCents: 400, durationMin: 30, difficulty: "Medium", slots: 80 },
  { title: "Complete a 10-question survey", description: "Answer all questions honestly. Takes about 8 minutes. Instant credit on approval.", category: "Surveys", rewardCents: 120, durationMin: 8, difficulty: "Easy", slots: 500 },
  { title: "Test a mobile app & report 3 bugs", description: "Install the test build, use every screen, and submit a bug report with screenshots and steps to reproduce.", category: "Testing", rewardCents: 600, durationMin: 45, difficulty: "Hard", slots: 40 },
  { title: "Write a 300-word blog post", description: "Write an original SEO-friendly post on the given topic. Plagiarism check applies. Grammar must be perfect.", category: "Writing", rewardCents: 800, durationMin: 60, difficulty: "Hard", slots: 30 },
  { title: "Data entry: 50 product listings", description: "Copy product names, prices and descriptions into the spreadsheet template provided. Double-check every row.", category: "Data Entry", rewardCents: 350, durationMin: 40, difficulty: "Medium", slots: 120 },
  { title: "Share & promote on social media", description: "Post the provided campaign content on 2 platforms with your referral link. Send live URLs as proof.", category: "Marketing", rewardCents: 200, durationMin: 20, difficulty: "Easy", slots: 300 },
  { title: "Translate 20 sentences (EN → ES)", description: "Translate the sentences naturally, not word-for-word. Native-level Spanish required.", category: "Translation", rewardCents: 500, durationMin: 35, difficulty: "Medium", slots: 60 },
  { title: "Night-shift bonus: overnight data tagging", description: "Tag images overnight (8pm–8am window). Earn 2x reward for completions submitted between midnight and 6am.", category: "Data Entry", rewardCents: 300, durationMin: 25, difficulty: "Easy", slots: 150 },
  { title: "Customer support simulation", description: "Reply to 5 simulated customer tickets following the help-center guidelines. Empathy + accuracy scored.", category: "Support", rewardCents: 450, durationMin: 30, difficulty: "Medium", slots: 75 },
];

export async function ensureSeed() {
  // site settings
  const [existingSettings] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  if (!existingSettings) {
    await db.insert(siteSettings).values({ id: 1, siteName: "OvernightPay", ownerEmail: OWNER_EMAIL, platformFeePct: 15, minWithdrawalCents: 1000, isLive: true });
  }

  // owner user
  const [owner] = await db.select().from(users).where(eq(users.email, OWNER_EMAIL)).limit(1);
  if (!owner) {
    await db.insert(users).values({
      email: OWNER_EMAIL,
      name: "Nicholas Darby Smith",
      passwordHash: hashPassword(getOwnerPassword()),
      role: "admin",
      referralCode: makeReferralCode(),
      payoutEmail: OWNER_EMAIL,
      payoutMethod: "PayPal",
      balanceCents: 0,
      totalEarnedCents: 0,
    });
  } else if (owner.role !== "admin") {
    await db.update(users).set({ role: "admin" }).where(eq(users.id, owner.id));
  }

  // tasks
  const allTasks = await db.select().from(tasks).limit(1);
  if (allTasks.length === 0) {
    for (const t of SEED_TASKS) {
      await db.insert(tasks).values(t);
    }
  }
}
