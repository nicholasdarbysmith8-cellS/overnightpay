"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, Users, ListChecks, Clock, Wallet, LogOut, Plus, Check, X, DollarSign, Globe, Mail, Settings, TrendingUp, ShieldCheck, Bell } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [newTask, setNewTask] = useState({ title: "", description: "", category: "General", reward: "2.50", durationMin: "15", difficulty: "Easy", slots: "100" });
  const [settings, setSettings] = useState({ platformFeePct: 15, minWithdrawalCents: 1000, isLive: true, paypalMeUrl: "" });
  const [credit, setCredit] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch("/api/admin");
    const d = await res.json();
    if (!res.ok) { setError(d.error || "Access denied"); return; }
    setData(d);
    if (d.settings) setSettings({ platformFeePct: d.settings.platformFeePct, minWithdrawalCents: d.settings.minWithdrawalCents, isLive: d.settings.isLive, paypalMeUrl: d.settings.paypalMeUrl || "" });
  }
  useEffect(() => { load(); }, []);

  async function act(body: any) {
    setMsg(""); setError("");
    const res = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json();
    if (!res.ok) { setError(d.error); return; }
    setMsg("Done ✓"); load();
  }

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newTask, rewardCents: Math.round(Number(newTask.reward) * 100), durationMin: Number(newTask.durationMin), slots: Number(newTask.slots) }) });
    if (res.ok) { setMsg("Task published live ✓"); setNewTask({ title: "", description: "", category: "General", reward: "2.50", durationMin: "15", difficulty: "Easy", slots: "100" }); load(); }
    else setError((await res.json()).error);
  }

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); }

  if (error && !data) return (
    <div className="min-h-screen bg-[#070B14] flex items-center justify-center px-4">
      <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-8 max-w-md w-full text-center">
        <ShieldCheck className="w-10 h-10 text-amber-400 mx-auto" />
        <h1 className="font-black text-xl mt-3">Owner access only</h1>
        <p className="text-sm text-slate-400 mt-2">{error}</p>
        <p className="text-sm mt-3 bg-white/5 rounded-xl p-3">Sign in with your owner email and private password.<br /><span className="text-slate-400">Admin credentials are kept server-side and never displayed publicly.</span></p>
        <div className="flex gap-2 mt-5">
          <Link href="/login" className="flex-1 py-3 rounded-xl bg-amber-400 text-[#070B14] font-black text-sm">Log in as owner</Link>
          <Link href="/" className="flex-1 py-3 rounded-xl bg-white/5 border border-white/15 font-bold text-sm">Back home</Link>
        </div>
      </div>
    </div>
  );
  if (!data) return <div className="min-h-screen bg-[#070B14] flex items-center justify-center"><Moon className="w-8 h-8 text-amber-400 animate-pulse" /></div>;

  const s = data.stats;
  return (
    <div className="min-h-screen bg-[#070B14]">
      <header className="sticky top-0 z-40 bg-[#070B14]/90 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center text-[#070B14]"><Moon className="w-4 h-4" /></span>
            <span className="font-black">Overnight<span className="text-amber-400">Pay</span></span>
            <span className="text-xs font-black bg-amber-400 text-[#070B14] px-2.5 py-1 rounded-full">OWNER ADMIN</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className="hidden sm:inline-flex text-sm font-semibold px-3 py-2 rounded-lg hover:bg-white/10">My dashboard</Link>
            <button onClick={logout} className="flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-lg hover:bg-white/10"><LogOut className="w-4 h-4" /> Log out</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {msg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm rounded-2xl px-4 py-3.5">{msg}</div>}
        {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-2xl px-4 py-3.5">{error}</div>}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { icon: Users, label: "Total users", value: s.users },
            { icon: ListChecks, label: "Tasks", value: s.tasks },
            { icon: Clock, label: "Pending reviews", value: s.pendingCompletions },
            { icon: Wallet, label: "Pending payouts", value: s.pendingWithdrawals },
            { icon: TrendingUp, label: "Total paid out", value: `$${(s.totalPaidCents / 100).toLocaleString()}` },
          ].map((c, i) => (
            <div key={i} className="bg-[#0D1526] border border-white/10 rounded-3xl p-5">
              <c.icon className="w-5 h-5 text-amber-400" />
              <p className="text-3xl font-black mt-2">{c.value}</p>
              <p className="text-xs text-slate-400 font-bold mt-0.5">{c.label}</p>
            </div>
          ))}
        </div>

        {/* Publish / Go-live panel */}
        <div className="bg-[#0D1526] border border-emerald-500/25 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-black text-lg flex items-center gap-2"><Globe className="w-5 h-5 text-emerald-400" /> Publish status — site is LIVE</h2>
            <span className="flex items-center gap-1.5 text-xs font-black bg-emerald-500/15 text-emerald-400 px-3 py-1.5 rounded-full"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> ACCEPTING SIGNUPS &amp; EARNINGS</span>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 mt-5 text-sm">
            <div className="bg-white/5 rounded-2xl p-4"><p className="font-bold flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Application deployed</p><p className="text-slate-400 mt-1 text-xs">Full-stack Next.js app with PostgreSQL — not a static page.</p></div>
            <div className="bg-white/5 rounded-2xl p-4"><p className="font-bold flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Owner email tied</p><p className="text-slate-400 mt-1 text-xs flex items-center gap-1"><Mail className="w-3 h-3" /> {s.ownerEmail}</p></div>
            <div className="bg-white/5 rounded-2xl p-4"><p className="font-bold flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Earning engine active</p><p className="text-slate-400 mt-1 text-xs">Tasks, wallet, referrals &amp; payouts all live.</p></div>
          </div>
          <div className="mt-5 bg-amber-400/10 border border-amber-400/25 rounded-2xl p-4 text-sm text-amber-200 flex gap-3">
            <Bell className="w-5 h-5 shrink-0" />
            <p><b>To start earning overnight:</b> share your site link, post tasks brands pay for, and collect the 15% platform fee on every reward. Payout requests from users land here for your approval — pay them via PayPal to {s.ownerEmail} and mark as paid.</p>
          </div>
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <Link href="/download" className="flex-1 py-3.5 rounded-xl bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-2 hover:bg-emerald-400">⬇ Download app (.ZIP) — one click</Link>
            <a href="/api/download" download className="flex-1 py-3.5 rounded-xl bg-white text-[#070B14] font-black text-sm flex items-center justify-center gap-2 hover:bg-slate-200">Direct ZIP download</a>
            <Link href="/download" className="flex-1 py-3.5 rounded-xl bg-white/5 border border-white/15 font-bold text-sm flex items-center justify-center gap-2">📱 Install on phone (PWA)</Link>
          </div>
          <p className="text-xs text-slate-500 mt-3">App is published as an installable PWA (manifest + service worker + icons) and as a downloadable ZIP with install guide. Share the /download page link to grow installs.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Create task */}
          <form onSubmit={createTask} className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
            <h2 className="font-black text-lg flex items-center gap-2"><Plus className="w-5 h-5 text-amber-400" /> Publish a new task</h2>
            <div className="mt-4 space-y-3">
              <input value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} required placeholder="Task title" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-amber-400/60" />
              <textarea value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} placeholder="Instructions for earners…" rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-amber-400/60" />
              <div className="grid grid-cols-2 gap-3">
                <input value={newTask.category} onChange={e => setNewTask({ ...newTask, category: e.target.value })} placeholder="Category" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                <select value={newTask.difficulty} onChange={e => setNewTask({ ...newTask, difficulty: e.target.value })} className="bg-[#0D1526] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none"><option>Easy</option><option>Medium</option><option>Hard</option></select>
                <input type="number" step="0.01" min="0.1" value={newTask.reward} onChange={e => setNewTask({ ...newTask, reward: e.target.value })} placeholder="Reward $" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                <input type="number" value={newTask.durationMin} onChange={e => setNewTask({ ...newTask, durationMin: e.target.value })} placeholder="Minutes" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
              </div>
              <button className="w-full py-3.5 rounded-xl bg-amber-400 text-[#070B14] font-black hover:bg-amber-300">Publish task live</button>
            </div>
            <h3 className="font-black mt-6 mb-3">All tasks</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {data.tasks.map((t: any) => (
                <div key={t.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 text-sm">
                  <span className="truncate">{t.title} <span className="text-slate-500">· ${(t.rewardCents / 100).toFixed(2)} · {t.status}</span></span>
                  <span className="text-xs text-slate-400 whitespace-nowrap ml-2">{t.completionsCount} done</span>
                </div>
              ))}
            </div>
          </form>

          {/* Settings */}
          <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
            <h2 className="font-black text-lg flex items-center gap-2"><Settings className="w-5 h-5 text-amber-400" /> Platform settings</h2>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-slate-400 uppercase">Platform fee (%) — your cut</span>
                <input type="number" value={settings.platformFeePct} onChange={e => setSettings({ ...settings, platformFeePct: Number(e.target.value) })} className="mt-1.5 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none" />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-slate-400 uppercase">Min withdrawal ($)</span>
                <input type="number" step="0.01" value={settings.minWithdrawalCents / 100} onChange={e => setSettings({ ...settings, minWithdrawalCents: Math.round(Number(e.target.value) * 100) })} className="mt-1.5 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none" />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-slate-400 uppercase">PayPal.me link — fastest manual option</span>
                <input type="url" value={settings.paypalMeUrl} onChange={e => setSettings({ ...settings, paypalMeUrl: e.target.value })} placeholder="https://paypal.me/yourname" className="mt-1.5 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-amber-400/60" />
                <span className="block text-xs text-slate-500 mt-1.5">No API secret needed. Manual PayPal payments are not automatically recorded as revenue.</span>
              </label>
              {settings.paypalMeUrl && <a href={settings.paypalMeUrl} target="_blank" rel="noreferrer" className="block text-sm font-bold text-sky-400 hover:text-sky-300">Open your PayPal.me link ↗</a>}
              <label className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3.5 cursor-pointer">
                <input type="checkbox" checked={settings.isLive} onChange={e => setSettings({ ...settings, isLive: e.target.checked })} className="w-4 h-4 accent-amber-400" />
                <span className="text-sm font-bold">Site is live &amp; accepting signups</span>
              </label>
              <button onClick={() => act({ action: "updateSettings", ...settings })} className="w-full py-3.5 rounded-xl bg-white text-[#070B14] font-black hover:bg-slate-200">Save settings</button>
            </div>
            <div className="mt-6 bg-white/5 rounded-2xl p-4 text-sm text-slate-400">
              <p className="font-bold text-white">Monetization checklist</p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed">
                <li>→ 15% platform fee setting — manual collection until payments are connected</li>
                <li>→ Sponsored tasks from brands (post them above)</li>
                <li>→ Automatic PayPal requires Business REST API credentials</li>
                <li>→ Run ads (Google AdSense) on the landing page for passive income</li>
                <li>→ Share referral links on TikTok/YouTube to grow users overnight</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
          <h2 className="font-black text-lg flex items-center gap-2"><Clock className="w-5 h-5 text-amber-400" /> Task submissions to review</h2>
          <div className="mt-4 space-y-2">
            {data.completions.map((c: any) => (
              <div key={c.completion.id} className="flex flex-wrap items-center justify-between gap-3 bg-white/5 rounded-xl px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-bold truncate">{c.taskTitle}</p>
                  <p className="text-xs text-slate-400">{c.userName} · {c.userEmail} · ${(c.completion.rewardCents / 100).toFixed(2)} · {c.completion.proof?.slice(0, 60)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-black px-2.5 py-1 rounded-full capitalize ${c.completion.status === "approved" ? "bg-emerald-500/15 text-emerald-400" : c.completion.status === "rejected" ? "bg-rose-500/15 text-rose-400" : "bg-amber-400/15 text-amber-400"}`}>{c.completion.status}</span>
                  {c.completion.status === "pending" && <>
                    <button onClick={() => act({ action: "reviewCompletion", id: c.completion.id, status: "approved" })} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-black"><Check className="w-3.5 h-3.5" /> Approve &amp; pay</button>
                    <button onClick={() => act({ action: "reviewCompletion", id: c.completion.id, status: "rejected" })} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 text-xs font-black"><X className="w-3.5 h-3.5" /> Reject</button>
                  </>}
                </div>
              </div>
            ))}
            {data.completions.length === 0 && <p className="text-sm text-slate-400">No submissions yet.</p>}
          </div>
        </div>

        {/* Payouts */}
        <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
          <h2 className="font-black text-lg flex items-center gap-2"><Wallet className="w-5 h-5 text-amber-400" /> Payout requests</h2>
          <div className="mt-4 space-y-2">
            {data.withdrawals.map((w: any) => (
              <div key={w.withdrawal.id} className="flex flex-wrap items-center justify-between gap-3 bg-white/5 rounded-xl px-4 py-3 text-sm">
                <div>
                  <p className="font-bold">${(w.withdrawal.amountCents / 100).toFixed(2)} → {w.withdrawal.destination} ({w.withdrawal.method})</p>
                  <p className="text-xs text-slate-400">{w.userName} · {w.userEmail} · {new Date(w.withdrawal.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-black px-2.5 py-1 rounded-full capitalize ${w.withdrawal.status === "paid" || w.withdrawal.status === "approved" ? "bg-emerald-500/15 text-emerald-400" : w.withdrawal.status === "rejected" ? "bg-rose-500/15 text-rose-400" : "bg-amber-400/15 text-amber-400"}`}>{w.withdrawal.status}</span>
                  {w.withdrawal.status === "pending" && <>
                    <button onClick={() => act({ action: "reviewWithdrawal", id: w.withdrawal.id, status: "paid" })} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-black"><DollarSign className="w-3.5 h-3.5" /> Mark paid</button>
                    <button onClick={() => act({ action: "reviewWithdrawal", id: w.withdrawal.id, status: "rejected" })} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 text-xs font-black"><X className="w-3.5 h-3.5" /> Reject</button>
                  </>}
                </div>
              </div>
            ))}
            {data.withdrawals.length === 0 && <p className="text-sm text-slate-400">No payout requests yet.</p>}
          </div>
        </div>

        {/* Users */}
        <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
          <h2 className="font-black text-lg flex items-center gap-2"><Users className="w-5 h-5 text-amber-400" /> Users ({data.users.length})</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead><tr className="text-left text-xs text-slate-400 uppercase"><th className="pb-3 pr-4">User</th><th className="pb-3 pr-4">Role</th><th className="pb-3 pr-4">Balance</th><th className="pb-3 pr-4">Earned</th><th className="pb-3 pr-4">Joined</th><th className="pb-3">Credit bonus</th></tr></thead>
              <tbody>
                {data.users.map((u: any) => (
                  <tr key={u.id} className="border-t border-white/5">
                    <td className="py-3 pr-4"><span className="font-bold">{u.name}</span><br /><span className="text-xs text-slate-500">{u.email}</span></td>
                    <td className="py-3 pr-4"><span className={`text-xs font-black px-2 py-1 rounded-full ${u.role === "admin" ? "bg-amber-400 text-[#070B14]" : "bg-white/10"}`}>{u.role}</span></td>
                    <td className="py-3 pr-4 font-bold">${(u.balanceCents / 100).toFixed(2)}</td>
                    <td className="py-3 pr-4 text-emerald-400 font-bold">${(u.totalEarnedCents / 100).toFixed(2)}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="py-3">
                      <div className="flex gap-1.5">
                        <input value={credit[u.id] || ""} onChange={e => setCredit({ ...credit, [u.id]: e.target.value })} placeholder="$" className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs outline-none" />
                        <button onClick={() => { const v = Number(credit[u.id]); if (v > 0) act({ action: "creditUser", userId: u.id, amountCents: Math.round(v * 100), note: "Admin bonus" }); }} className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-black hover:bg-white/20">Add</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
