import { pgTable, uuid, varchar, integer, timestamp, text, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("user"), // user | admin
  balanceCents: integer("balance_cents").notNull().default(0),
  totalEarnedCents: integer("total_earned_cents").notNull().default(0),
  referralCode: varchar("referral_code", { length: 20 }).notNull().unique(),
  referredBy: varchar("referred_by", { length: 20 }),
  payoutEmail: varchar("payout_email", { length: 255 }),
  payoutMethod: varchar("payout_method", { length: 40 }).default("PayPal"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 60 }).notNull().default("General"),
  rewardCents: integer("reward_cents").notNull(),
  durationMin: integer("duration_min").notNull().default(10),
  difficulty: varchar("difficulty", { length: 20 }).notNull().default("Easy"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  slots: integer("slots").notNull().default(100),
  completionsCount: integer("completions_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const taskCompletions = pgTable("task_completions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  taskId: uuid("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending approved rejected
  proof: text("proof").default(""),
  rewardCents: integer("reward_cents").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 30 }).notNull(), // earning referral withdrawal bonus
  amountCents: integer("amount_cents").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("completed"),
  note: text("note").default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const withdrawals = pgTable("withdrawals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amountCents: integer("amount_cents").notNull(),
  method: varchar("method", { length: 40 }).notNull().default("PayPal"),
  destination: varchar("destination", { length: 255 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending approved paid rejected
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  siteName: varchar("site_name", { length: 120 }).default("OvernightPay"),
  ownerEmail: varchar("owner_email", { length: 255 }).default("nicholasdarbysmithsmith8@gmail.com"),
  paypalMeUrl: varchar("paypal_me_url", { length: 255 }),
  platformFeePct: integer("platform_fee_pct").default(15),
  minWithdrawalCents: integer("min_withdrawal_cents").default(1000),
  isLive: boolean("is_live").default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
