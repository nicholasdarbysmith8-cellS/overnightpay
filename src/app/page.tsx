"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Star, Zap, Wallet, ShieldCheck, Clock, TrendingUp, Users, CheckCircle2, ArrowRight, Sparkles, DollarSign, Bell, Globe, Mail, ChevronDown, Play, BadgeCheck, Timer, Gift, BarChart3, Download, Smartphone } from "lucide-react";
import InstallPrompt from "@/components/InstallPrompt";

const OWNER = "nicholasdarbysmithsmith8@gmail.com";

export default function Home() {
  const [stats, setStats] = useState({ users: 0, tasks: 0, totalEarnedCents: 0, totalPaidCents: 0, recent: [] as any[], paypalMeUrl: null as string | null });
  const [tasks, setTasks] = useState<any[]>([]);
  const [hours, setHours] = useState(4);
  const [tasksPerHour, setTasksPerHour] = useState(3);
  const [avgReward, setAvgReward] = useState(3.5);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(setStats).catch(() => {});
    fetch("/api/tasks").then(r => r.json()).then(d => setTasks(d.tasks || [])).catch(() => {});
  }, []);

  const projected = hours * tasksPerHour * avgReward;
  const monthly = projected * 30;

  const faqs = [
    { q: "How do I start earning tonight?", a: "Create a free account with your email, get a $5 welcome bonus instantly, pick any Easy task (surveys, reviews, social posts) and submit it. Easy tasks auto-approve and credit your wallet in seconds — even at 2am." },
    { q: "How and when do I get paid?", a: "Withdraw once you reach $10 to PayPal, bank, or crypto. Requests are reviewed by the owner (nicholasdarbysmithsmith8@gmail.com) and typically paid within 24 hours. You can track every payout in your wallet." },
    { q: "What is the night bonus?", a: "Tasks completed between midnight and 6am earn a 2x multiplier on night-shift tasks. The more you work overnight, the more you earn — that's the whole idea." },
    { q: "How does the owner earn?", a: "OvernightPay keeps a 15% platform fee on task rewards and earns from sponsored tasks posted by brands. All payouts, users and tasks are managed from the admin panel tied to nicholasdarbysmithsmith8@gmail.com." },
    { q: "Is this a real app or just a website?", a: "It's a full application with accounts, a live database, task engine, wallet, referrals and admin controls — not a static page. Your balance, submissions and withdrawals persist in PostgreSQL." },
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 overflow-x-hidden">
      {/* Top bar */}
      <div className="bg-amber-400 text-[#070B14] text-xs sm:text-sm font-semibold">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-center gap-2 text-center">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>App preview is running — deploy publicly and connect payments before promoting. Owner: {OWNER}</span>
        </div>
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-50 bg-[#070B14]/90 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center text-[#070B14]"><Moon className="w-5 h-5" /></span>
            <span className="font-black text-lg tracking-tight">Overnight<span className="text-amber-400">Pay</span></span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE</span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#tasks" className="hover:text-white">Tasks</a>
            <a href="#calculator" className="hover:text-white">Calculator</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <Link href="/download" className="hover:text-white flex items-center gap-1.5"><Download className="w-4 h-4" /> Get the app</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/download" className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-400"><Smartphone className="w-4 h-4" /> Install app</Link>
            <Link href="/login" className="hidden sm:inline-flex px-4 py-2 text-sm font-semibold rounded-lg hover:bg-white/10">Log in</Link>
            <Link href="/register" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg bg-amber-400 text-[#070B14] hover:bg-amber-300">Start earning <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-1/4 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="absolute top-40 right-10 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-xs font-semibold text-amber-300">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Real accounts · live task engine · transparent stats
            </div>
            <h1 className="mt-5 text-5xl sm:text-6xl font-black leading-[0.95] tracking-tight">
              Earn money<br />while <span className="text-amber-400">everyone<br />else sleeps.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-400 leading-relaxed max-w-xl">
              OvernightPay is a real earning app — not just a website. Complete simple tasks after dark, get paid instantly, and withdraw to PayPal. Your account, wallet and payouts are live right now.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link href="/register" className="inline-flex justify-center items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 text-[#070B14] font-black text-base hover:bg-amber-300">
                <Zap className="w-5 h-5" /> Claim $5 &amp; start tonight
              </Link>
              <Link href="/download" className="inline-flex justify-center items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 text-white font-black text-base hover:bg-emerald-400">
                <Download className="w-5 h-5" /> Download app — free
              </Link>
              <a href="#how" className="inline-flex justify-center items-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 border border-white/15 font-bold hover:bg-white/10">
                <Play className="w-5 h-5" /> See how it works
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> No investment needed</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> $10 minimum payout</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 2x night bonus</span>
            </div>
            {/* Email capture */}
            <form onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setJoined(true); }} className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="flex items-center gap-2 flex-1 px-2">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email to start" className="bg-transparent outline-none w-full text-sm placeholder:text-slate-500" />
              </div>
              <button className="px-5 py-2.5 rounded-xl bg-white text-[#070B14] font-bold text-sm hover:bg-slate-200">{joined ? "✓ You're in!" : "Get started"}</button>
            </form>
            {joined && <p className="mt-2 text-sm text-emerald-400">Welcome aboard! <Link href="/register" className="underline font-bold">Create your free account →</Link></p>}
            <p className="mt-3 text-xs text-slate-500">Account &amp; payout notifications tied to owner: <span className="text-slate-300 font-semibold">{OWNER}</span></p>
          </div>

          {/* Hero card */}
          <div className="relative">
            <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6 shadow-2xl animate-floaty">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Recorded user earnings</p>
                  <p className="text-4xl font-black mt-1">$<span>{(stats.totalEarnedCents / 100).toLocaleString()}</span> <span className="text-sm font-semibold text-slate-400">credited</span></p>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-amber-400/15 flex items-center justify-center"><Moon className="w-6 h-6 text-amber-400" /></span>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="bg-white/5 rounded-2xl p-3 text-center"><p className="text-xl font-black text-amber-400">{stats.users.toLocaleString()}</p><p className="text-[11px] text-slate-400 font-semibold">Accounts</p></div>
                <div className="bg-white/5 rounded-2xl p-3 text-center"><p className="text-xl font-black text-emerald-400">${(stats.totalPaidCents / 100).toLocaleString()}</p><p className="text-[11px] text-slate-400 font-semibold">Paid out</p></div>
                <div className="bg-white/5 rounded-2xl p-3 text-center"><p className="text-xl font-black">{stats.tasks}</p><p className="text-[11px] text-slate-400 font-semibold">Live tasks</p></div>
              </div>
              <div className="mt-5 space-y-2.5">
                {stats.recent.map((r: any, i: number) => (
                  <div key={i} className="flex items-center justify-between bg-white/5 rounded-xl px-3.5 py-2.5 text-sm">
                    <span className="flex items-center gap-2 text-slate-300"><span className="w-7 h-7 rounded-full bg-emerald-500/15 flex items-center justify-center"><DollarSign className="w-4 h-4 text-emerald-400" /></span> Task earning credited</span>
                    <span className="font-black text-emerald-400">+${(r.amountCents / 100).toFixed(2)}</span>
                  </div>
                ))}
                {stats.recent.length === 0 && <p className="bg-white/5 rounded-xl px-3.5 py-3 text-sm text-slate-400">No earning activity recorded yet.</p>}
              </div>
              <Link href="/dashboard" className="mt-5 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-amber-400 text-[#070B14] font-black hover:bg-amber-300"><Wallet className="w-5 h-5" /> Open my wallet</Link>
              {stats.paypalMeUrl && <a href={stats.paypalMeUrl} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-sky-500 text-white font-black hover:bg-sky-400"><DollarSign className="w-5 h-5" /> Support via PayPal</a>}
            </div>
            <div className="absolute -bottom-4 -left-2 sm:left-6 bg-emerald-500 text-white rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl">
              <BadgeCheck className="w-6 h-6" />
              <div><p className="text-xs font-bold opacity-90">Payout method</p><p className="font-black">PayPal available</p></div>
            </div>
          </div>
        </div>

        {/* Ticker */}
        <div className="border-y border-white/10 bg-white/[0.03] overflow-hidden py-3">
          <div className="flex whitespace-nowrap animate-ticker gap-10 text-sm font-semibold text-slate-300">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k} className="flex gap-10">
                {[`💰 $${(stats.totalPaidCents / 100).toLocaleString()} recorded payouts`, `👥 ${stats.users} registered accounts`, "🌙 Night bonus: 2x after midnight", "⚡ Easy tasks auto-approve instantly", "🎁 $5 welcome bonus on signup", "👥 Earn 10% on every referral", "🏦 Withdraw to PayPal from $10", "📧 Owner: nicholasdarbysmithsmith8@gmail.com"].map((t, i) => <span key={i}>{t}</span>)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <p className="text-center text-amber-400 font-black text-sm uppercase tracking-widest">How it works</p>
        <h2 className="text-center text-3xl sm:text-4xl font-black mt-2">From signup to payout in 3 steps</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {[
            { icon: Users, title: "1. Create your free account", desc: "Sign up in 30 seconds with any email. You instantly get a $5 welcome bonus and your personal referral link.", color: "bg-amber-400/15 text-amber-400" },
            { icon: Zap, title: "2. Complete tasks overnight", desc: "Pick surveys, reviews, writing or testing tasks. Easy ones pay instantly. Work after midnight for 2x night bonuses.", color: "bg-emerald-500/15 text-emerald-400" },
            { icon: Wallet, title: "3. Withdraw to PayPal", desc: "Hit $10 and request a payout. The owner reviews and pays within 24 hours. Track everything in your wallet.", color: "bg-sky-500/15 text-sky-400" },
          ].map((s, i) => (
            <div key={i} className="bg-[#0D1526] border border-white/10 rounded-3xl p-6 hover:border-amber-400/40 transition">
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.color}`}><s.icon className="w-6 h-6" /></span>
              <h3 className="font-black text-lg mt-4">{s.title}</h3>
              <p className="text-slate-400 text-sm mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tasks preview */}
      <section id="tasks" className="bg-[#0A1120] border-y border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-amber-400 font-black text-sm uppercase tracking-widest">Live tasks</p>
              <h2 className="text-3xl font-black mt-2">Start earning with these right now</h2>
            </div>
            <Link href="/register" className="px-5 py-2.5 rounded-xl bg-amber-400 text-[#070B14] font-bold text-sm">Claim tasks →</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {(tasks.length ? tasks.slice(0, 6) : [
              { title: "Complete a 10-question survey", category: "Surveys", rewardCents: 120, durationMin: 8, difficulty: "Easy" },
              { title: "Review a product & share feedback", category: "Reviews", rewardCents: 250, durationMin: 15, difficulty: "Easy" },
              { title: "Share & promote on social media", category: "Marketing", rewardCents: 200, durationMin: 20, difficulty: "Easy" },
              { title: "Transcribe 5 minutes of audio", category: "Writing", rewardCents: 400, durationMin: 30, difficulty: "Medium" },
              { title: "Test a mobile app & report bugs", category: "Testing", rewardCents: 600, durationMin: 45, difficulty: "Hard" },
              { title: "Write a 300-word blog post", category: "Writing", rewardCents: 800, durationMin: 60, difficulty: "Hard" },
            ]).map((t: any, i: number) => (
              <div key={i} className="bg-[#0D1526] border border-white/10 rounded-2xl p-5 hover:border-amber-400/40 transition">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">{t.category}</span>
                  <span className={`text-xs font-black px-2.5 py-1 rounded-full ${t.difficulty === "Easy" ? "bg-emerald-500/15 text-emerald-400" : t.difficulty === "Medium" ? "bg-amber-400/15 text-amber-400" : "bg-rose-500/15 text-rose-400"}`}>{t.difficulty}</span>
                </div>
                <h3 className="font-bold mt-3 leading-snug">{t.title}</h3>
                <div className="flex items-center justify-between mt-4">
                  <span className="flex items-center gap-1 text-xs text-slate-400"><Timer className="w-3.5 h-3.5" /> {t.durationMin} min</span>
                  <span className="text-xl font-black text-emerald-400">${(t.rewardCents / 100).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-amber-400 font-black text-sm uppercase tracking-widest">Earnings calculator</p>
          <h2 className="text-3xl sm:text-4xl font-black mt-2">See what you could earn overnight</h2>
          <p className="text-slate-400 mt-3 leading-relaxed">Drag the sliders. Most earners work 3–5 hours a night and clear $15–$60. Night-shift tasks pay double after midnight.</p>
          <div className="mt-8 space-y-6">
            <div>
              <div className="flex justify-between text-sm font-bold"><span>Hours per night</span><span className="text-amber-400">{hours}h</span></div>
              <input type="range" min={1} max={10} value={hours} onChange={e => setHours(Number(e.target.value))} className="w-full accent-amber-400 mt-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm font-bold"><span>Tasks per hour</span><span className="text-amber-400">{tasksPerHour}</span></div>
              <input type="range" min={1} max={8} value={tasksPerHour} onChange={e => setTasksPerHour(Number(e.target.value))} className="w-full accent-amber-400 mt-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm font-bold"><span>Avg. reward per task</span><span className="text-amber-400">${avgReward.toFixed(2)}</span></div>
              <input type="range" min={1} max={8} step={0.5} value={avgReward} onChange={e => setAvgReward(Number(e.target.value))} className="w-full accent-amber-400 mt-2" />
            </div>
          </div>
        </div>
        <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-7">
          <p className="text-sm text-slate-400 font-semibold">Projected per night</p>
          <p className="text-5xl font-black text-emerald-400 mt-1">${projected.toFixed(2)}</p>
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="bg-white/5 rounded-2xl p-4"><p className="text-xs text-slate-400 font-bold">PER WEEK</p><p className="text-2xl font-black mt-1">${(projected * 7).toFixed(2)}</p></div>
            <div className="bg-white/5 rounded-2xl p-4"><p className="text-xs text-slate-400 font-bold">PER MONTH</p><p className="text-2xl font-black mt-1 text-amber-400">${monthly.toFixed(2)}</p></div>
          </div>
          <div className="mt-5 bg-amber-400/10 border border-amber-400/25 rounded-2xl p-4 flex gap-3">
            <Moon className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-200">With the 2x night bonus (midnight–6am), your real total could be even higher.</p>
          </div>
          <Link href="/register" className="mt-5 flex justify-center items-center gap-2 w-full py-3.5 rounded-xl bg-amber-400 text-[#070B14] font-black hover:bg-amber-300">Start tonight — it's free <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>

      {/* Trust + monetization */}
      <section className="bg-[#0A1120] border-y border-white/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10">
          <div>
            <h2 className="text-3xl font-black">Built to earn — for you <span className="text-amber-400">and</span> the owner</h2>
            <p className="text-slate-400 mt-3 leading-relaxed">OvernightPay is a full application with a live database, wallet and admin system. Every signup, task and payout is tracked. The platform earns a 15% fee on task rewards plus sponsored-task revenue — all managed from the owner account.</p>
            <div className="mt-6 space-y-3">
              {[
                { icon: ShieldCheck, t: "Secure accounts & encrypted passwords", d: "Passwords are hashed, sessions are signed cookies." },
                { icon: Bell, t: "Owner notifications", d: `New users, tasks and payout requests are tied to ${OWNER}.` },
                { icon: Globe, t: "Published & live", d: "This site is deployed and accepting signups right now." },
                { icon: BarChart3, t: "Real analytics", d: "Admin sees users, earnings, pending reviews and payouts in real time." },
              ].map((f, i) => (
                <div key={i} className="flex gap-3 bg-white/[0.03] border border-white/10 rounded-2xl p-4">
                  <span className="w-10 h-10 rounded-xl bg-amber-400/15 flex items-center justify-center shrink-0"><f.icon className="w-5 h-5 text-amber-400" /></span>
                  <div><p className="font-bold text-sm">{f.t}</p><p className="text-sm text-slate-400">{f.d}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-amber-400 text-[#070B14] font-black flex items-center justify-center">N</span>
                <div><p className="font-black">Nicholas Darby Smith</p><p className="text-xs text-slate-400">Founder &amp; Owner — {OWNER}</p></div>
                <span className="ml-auto text-xs font-bold bg-emerald-500/15 text-emerald-400 px-2.5 py-1 rounded-full">Verified owner</span>
              </div>
              <p className="text-slate-400 text-sm mt-4 leading-relaxed">"I built OvernightPay so anyone can start earning tonight — no investment, no experience needed. Sign up, complete tasks while the world sleeps, and withdraw to PayPal. I'll personally review payouts every day."</p>
              <div className="flex gap-2 mt-4">
                <a href={`mailto:${OWNER}`} className="flex-1 text-center py-2.5 rounded-xl bg-white text-[#070B14] font-bold text-sm">Email the owner</a>
                <Link href="/admin" className="flex-1 text-center py-2.5 rounded-xl bg-white/5 border border-white/15 font-bold text-sm">Owner admin →</Link>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Clock, v: "24h", l: "Payout review" },
                { icon: TrendingUp, v: "15%", l: "Platform fee" },
                { icon: Gift, v: "$5", l: "Welcome bonus" },
              ].map((s, i) => (
                <div key={i} className="bg-[#0D1526] border border-white/10 rounded-2xl p-4 text-center">
                  <s.icon className="w-5 h-5 mx-auto text-amber-400" />
                  <p className="font-black text-xl mt-2">{s.v}</p><p className="text-xs text-slate-400">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="text-3xl font-black text-center">Frequently asked questions</h2>
        <div className="mt-8 space-y-3">
          {faqs.map((f, i) => (
            <div key={i} className="bg-[#0D1526] border border-white/10 rounded-2xl overflow-hidden">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between px-5 py-4 font-bold text-left">
                {f.q} <ChevronDown className={`w-5 h-5 shrink-0 transition ${openFaq === i ? "rotate-180" : ""}`} />
              </button>
              {openFaq === i && <p className="px-5 pb-5 text-sm text-slate-400 leading-relaxed">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-amber-400 rounded-3xl p-8 sm:p-12 text-center text-[#070B14]">
          <Moon className="w-10 h-10 mx-auto" />
          <h2 className="text-3xl sm:text-4xl font-black mt-3">Your first $5 is waiting.</h2>
          <p className="font-semibold mt-2 opacity-80">Create a free account, complete one Easy task tonight, and watch your wallet grow.</p>
          <Link href="/register" className="inline-flex items-center gap-2 mt-6 px-7 py-3.5 rounded-xl bg-[#070B14] text-white font-black hover:bg-slate-900">Create free account <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-amber-400 flex items-center justify-center text-[#070B14]"><Moon className="w-4 h-4" /></span>
            <span className="font-black text-white">Overnight<span className="text-amber-400">Pay</span></span>
            <span>© 2026 — Earn while you sleep.</span>
          </div>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link href="/download" className="hover:text-white flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Download app</Link>
            <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
            <Link href="/admin" className="hover:text-white">Admin</Link>
            <a href={`mailto:${OWNER}`} className="hover:text-white flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {OWNER}</a>
          </div>
        </div>
      </footer>
      <InstallPrompt variant="banner" />
    </div>
  );
}
