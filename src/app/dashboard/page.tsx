"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, Wallet, Zap, Users, Settings, LogOut, DollarSign, Clock, CheckCircle2, Copy, Check, Send, TrendingUp, Gift, ArrowUpRight, AlertCircle, LayoutDashboard, ListChecks, History, Share2 } from "lucide-react";

type Tab = "overview" | "tasks" | "wallet" | "referrals" | "settings";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [wallet, setWallet] = useState<any>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [withdrawAmt, setWithdrawAmt] = useState("10");
  const [withdrawDest, setWithdrawDest] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("PayPal");
  const [payoutEmail, setPayoutEmail] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("PayPal");
  const [loading, setLoading] = useState(true);

  async function load() {
    const [me, tk, wl] = await Promise.all([
      fetch("/api/auth/me").then(r => r.json()),
      fetch("/api/tasks").then(r => r.json()),
      fetch("/api/wallet").then(r => r.json()).catch(() => ({})),
    ]);
    if (!me.user) { router.push("/login"); return; }
    setUser(me.user);
    setTasks(tk.tasks || []);
    setWallet(wl);
    if (wl.user) { setWithdrawDest(wl.user.payoutEmail || me.user.email); setPayoutEmail(wl.user.payoutEmail || me.user.email); setPayoutMethod(wl.user.payoutMethod || "PayPal"); setWithdrawMethod(wl.user.payoutMethod || "PayPal"); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function completeTask(id: string) {
    setErr(""); setMsg("");
    const res = await fetch(`/api/tasks/${id}/complete`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ proof: proofs[id] || "Completed via dashboard" }) });
    const data = await res.json();
    if (!res.ok) { setErr(data.error); return; }
    setMsg(data.autoApproved ? `🎉 Approved instantly! +$${(data.reward / 100).toFixed(2)} credited to your wallet.` : "✅ Submitted! The owner will review it shortly.");
    load();
  }

  async function withdraw() {
    setErr(""); setMsg("");
    const res = await fetch("/api/wallet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "withdraw", amountCents: Math.round(Number(withdrawAmt) * 100), destination: withdrawDest, method: withdrawMethod }) });
    const data = await res.json();
    if (!res.ok) { setErr(data.error); return; }
    setMsg("💸 Withdrawal requested! The owner will pay within 24 hours.");
    load();
  }

  async function savePayout() {
    const res = await fetch("/api/wallet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "updatePayout", payoutEmail, payoutMethod }) });
    if (res.ok) { setMsg("✅ Payout details saved."); load(); }
  }

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); }

  if (loading) return <div className="min-h-screen bg-[#070B14] flex items-center justify-center"><Moon className="w-8 h-8 text-amber-400 animate-pulse" /></div>;
  if (!user) return null;

  const balance = wallet?.user?.balanceCents ?? user.balanceCents;
  const totalEarned = wallet?.user?.totalEarnedCents ?? user.totalEarnedCents;
  const referralLink = `${typeof window !== "undefined" ? window.location.origin : ""}/register?ref=${user.referralCode}`;
  const txs = wallet?.transactions || [];
  const wds = wallet?.withdrawals || [];
  const completions = wallet?.completions || [];
  const referrals = wallet?.referrals || [];
  const referralEarnings = txs.filter((t: any) => t.type === "referral").reduce((s: number, t: any) => s + t.amountCents, 0);

  const nav = [
    { id: "overview" as Tab, label: "Overview", icon: LayoutDashboard },
    { id: "tasks" as Tab, label: "Earn tasks", icon: ListChecks },
    { id: "wallet" as Tab, label: "Wallet", icon: Wallet },
    { id: "referrals" as Tab, label: "Referrals", icon: Share2 },
    { id: "settings" as Tab, label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#070B14]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#070B14]/90 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center text-[#070B14]"><Moon className="w-4 h-4" /></span>
            <span className="font-black">Overnight<span className="text-amber-400">Pay</span></span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 text-sm font-black px-3 py-1.5 rounded-full"><Wallet className="w-4 h-4" /> ${(balance / 100).toFixed(2)}</span>
            <span className="hidden md:block text-sm text-slate-300">{user.name} <span className="text-slate-500">· {user.email}</span></span>
            {user.role === "admin" && <Link href="/admin" className="text-xs font-black bg-amber-400 text-[#070B14] px-3 py-1.5 rounded-full">ADMIN</Link>}
            <Link href="/download" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold px-3 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-400">⬇ Get app</Link>
            <button onClick={logout} className="flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-lg hover:bg-white/10"><LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Log out</span></button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-[240px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="bg-[#0D1526] border border-white/10 rounded-3xl p-3 h-fit lg:sticky lg:top-24">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {nav.map(n => (
              <button key={n.id} onClick={() => setTab(n.id)} className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition ${tab === n.id ? "bg-amber-400 text-[#070B14]" : "text-slate-300 hover:bg-white/5"}`}>
                <n.icon className="w-4 h-4" /> {n.label}
                {n.id === "tasks" && <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${tab === n.id ? "bg-[#070B14]/15" : "bg-white/10"}`}>{tasks.filter((t: any) => !t.myStatus).length}</span>}
              </button>
            ))}
          </nav>
          <div className="hidden lg:block mt-4 bg-white/5 rounded-2xl p-4">
            <p className="text-xs font-bold text-slate-400">YOUR REFERRAL CODE</p>
            <p className="font-black text-amber-400 text-lg mt-1">{user.referralCode}</p>
            <p className="text-xs text-slate-400 mt-1">Earn 10% on every referral's earnings.</p>
          </div>
        </aside>

        <main>
          {msg && <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm rounded-2xl px-4 py-3.5">{msg}</div>}
          {err && <div className="mb-4 flex gap-2 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-2xl px-4 py-3.5"><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{err}</div>}

          {tab === "overview" && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-amber-400 text-[#070B14] rounded-3xl p-6">
                  <p className="text-xs font-black uppercase tracking-wider opacity-70">Available balance</p>
                  <p className="text-4xl font-black mt-1">${(balance / 100).toFixed(2)}</p>
                  <button onClick={() => setTab("wallet")} className="mt-4 inline-flex items-center gap-1.5 bg-[#070B14] text-white text-sm font-bold px-4 py-2 rounded-xl">Withdraw <ArrowUpRight className="w-4 h-4" /></button>
                </div>
                <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total earned</p>
                  <p className="text-4xl font-black mt-1 text-emerald-400">${(totalEarned / 100).toFixed(2)}</p>
                  <p className="text-sm text-slate-400 mt-2 flex items-center gap-1"><TrendingUp className="w-4 h-4" /> Lifetime earnings</p>
                </div>
                <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Referral earnings</p>
                  <p className="text-4xl font-black mt-1">${(referralEarnings / 100).toFixed(2)}</p>
                  <p className="text-sm text-slate-400 mt-2 flex items-center gap-1"><Users className="w-4 h-4" /> {referrals.length} referrals</p>
                </div>
              </div>

              <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-black text-lg flex items-center gap-2"><Zap className="w-5 h-5 text-amber-400" /> Quick earn — available now</h2>
                  <button onClick={() => setTab("tasks")} className="text-sm font-bold text-amber-400">View all →</button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 mt-4">
                  {tasks.filter((t: any) => !t.myStatus).slice(0, 4).map((t: any) => (
                    <div key={t.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{t.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{t.category} · {t.durationMin} min · {t.difficulty}</p>
                      </div>
                      <span className="font-black text-emerald-400 whitespace-nowrap">${(t.rewardCents / 100).toFixed(2)}</span>
                    </div>
                  ))}
                  {tasks.filter((t: any) => !t.myStatus).length === 0 && <p className="text-sm text-slate-400">All tasks completed — new tasks drop daily. Check back tonight!</p>}
                </div>
              </div>

              <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                <h2 className="font-black text-lg flex items-center gap-2"><History className="w-5 h-5 text-amber-400" /> Recent activity</h2>
                <div className="mt-4 space-y-2">
                  {txs.slice(0, 6).map((t: any) => (
                    <div key={t.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 text-sm">
                      <span className="text-slate-300 capitalize">{t.type} — <span className="text-slate-500">{t.note || ""}</span></span>
                      <span className={`font-black ${t.amountCents >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{t.amountCents >= 0 ? "+" : ""}${(t.amountCents / 100).toFixed(2)}</span>
                    </div>
                  ))}
                  {txs.length === 0 && <p className="text-sm text-slate-400">No activity yet. Complete your first task!</p>}
                </div>
              </div>
            </div>
          )}

          {tab === "tasks" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-black text-xl">Earn tasks</h2>
                <span className="text-xs font-bold bg-amber-400/15 text-amber-400 border border-amber-400/25 px-3 py-1.5 rounded-full flex items-center gap-1.5"><Moon className="w-3.5 h-3.5" /> 2x night bonus after midnight</span>
              </div>
              {tasks.map((t: any) => (
                <div key={t.id} className="bg-[#0D1526] border border-white/10 rounded-3xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex-1 min-w-[220px]">
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs font-bold bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">{t.category}</span>
                        <span className={`text-xs font-black px-2.5 py-1 rounded-full ${t.difficulty === "Easy" ? "bg-emerald-500/15 text-emerald-400" : t.difficulty === "Medium" ? "bg-amber-400/15 text-amber-400" : "bg-rose-500/15 text-rose-400"}`}>{t.difficulty}{t.difficulty === "Easy" ? " · instant pay" : ""}</span>
                        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {t.durationMin} min</span>
                      </div>
                      <h3 className="font-black mt-2.5">{t.title}</h3>
                      <p className="text-sm text-slate-400 mt-1 leading-relaxed">{t.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-emerald-400">${(t.rewardCents / 100).toFixed(2)}</p>
                      <p className="text-xs text-slate-500">{t.completionsCount} completed</p>
                    </div>
                  </div>
                  {t.myStatus ? (
                    <div className={`mt-4 flex items-center gap-2 text-sm font-bold rounded-xl px-4 py-3 ${t.myStatus === "approved" ? "bg-emerald-500/10 text-emerald-400" : t.myStatus === "pending" ? "bg-amber-400/10 text-amber-400" : "bg-rose-500/10 text-rose-400"}`}>
                      <CheckCircle2 className="w-4 h-4" /> Status: {t.myStatus === "approved" ? "Approved — paid ✓" : t.myStatus === "pending" ? "Pending review by owner" : "Rejected"}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col sm:flex-row gap-2">
                      <input value={proofs[t.id] || ""} onChange={e => setProofs({ ...proofs, [t.id]: e.target.value })} placeholder="Proof / link / notes (optional)" className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-amber-400/60" />
                      <button onClick={() => completeTask(t.id)} className="px-5 py-3 rounded-xl bg-amber-400 text-[#070B14] font-black text-sm hover:bg-amber-300 whitespace-nowrap">Submit &amp; earn</button>
                    </div>
                  )}
                </div>
              ))}
              {tasks.length === 0 && <p className="text-slate-400">No tasks right now. New tasks are added by the owner daily.</p>}
            </div>
          )}

          {tab === "wallet" && (
            <div className="space-y-5">
              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                  <h2 className="font-black text-lg flex items-center gap-2"><Send className="w-5 h-5 text-amber-400" /> Request payout</h2>
                  <p className="text-sm text-slate-400 mt-1">Minimum $10.00. Paid within 24 hours by the owner.</p>
                  <label className="block mt-5">
                    <span className="text-xs font-bold text-slate-400 uppercase">Amount ($)</span>
                    <input type="number" min={10} step="0.01" value={withdrawAmt} onChange={e => setWithdrawAmt(e.target.value)} className="mt-1.5 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-amber-400/60" />
                  </label>
                  <label className="block mt-4">
                    <span className="text-xs font-bold text-slate-400 uppercase">Method</span>
                    <select value={withdrawMethod} onChange={e => setWithdrawMethod(e.target.value)} className="mt-1.5 w-full bg-[#0D1526] border border-white/10 rounded-xl px-4 py-3 outline-none">
                      <option>PayPal</option><option>Bank transfer</option><option>Crypto</option><option>Cash App</option>
                    </select>
                  </label>
                  <label className="block mt-4">
                    <span className="text-xs font-bold text-slate-400 uppercase">Destination email / account</span>
                    <input value={withdrawDest} onChange={e => setWithdrawDest(e.target.value)} className="mt-1.5 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-amber-400/60" />
                  </label>
                  <button onClick={withdraw} className="mt-5 w-full py-3.5 rounded-xl bg-amber-400 text-[#070B14] font-black hover:bg-amber-300">Request payout</button>
                  <p className="text-xs text-slate-500 mt-3 text-center">Balance: ${(balance / 100).toFixed(2)}</p>
                </div>
                <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                  <h2 className="font-black text-lg">Payout history</h2>
                  <div className="mt-4 space-y-2">
                    {wds.map((w: any) => (
                      <div key={w.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 text-sm">
                        <div><p className="font-bold">${(w.amountCents / 100).toFixed(2)} → {w.destination}</p><p className="text-xs text-slate-500">{w.method} · {new Date(w.createdAt).toLocaleDateString()}</p></div>
                        <span className={`text-xs font-black px-2.5 py-1 rounded-full capitalize ${w.status === "paid" || w.status === "approved" ? "bg-emerald-500/15 text-emerald-400" : w.status === "rejected" ? "bg-rose-500/15 text-rose-400" : "bg-amber-400/15 text-amber-400"}`}>{w.status}</span>
                      </div>
                    ))}
                    {wds.length === 0 && <p className="text-sm text-slate-400">No payouts yet. Reach $10 and withdraw!</p>}
                  </div>
                  <h3 className="font-black mt-6">My submissions</h3>
                  <div className="mt-3 space-y-2">
                    {completions.slice(0, 5).map((c: any) => (
                      <div key={c.completion.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 text-sm">
                        <span className="truncate">{c.taskTitle}</span>
                        <span className="font-black text-emerald-400 whitespace-nowrap ml-2">${(c.completion.rewardCents / 100).toFixed(2)}</span>
                      </div>
                    ))}
                    {completions.length === 0 && <p className="text-sm text-slate-400">No submissions yet.</p>}
                  </div>
                </div>
              </div>
              <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                <h2 className="font-black text-lg">All transactions</h2>
                <div className="mt-4 space-y-2">
                  {txs.map((t: any) => (
                    <div key={t.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 text-sm">
                      <div className="min-w-0"><p className="capitalize font-semibold">{t.type}</p><p className="text-xs text-slate-500 truncate">{t.note} · {new Date(t.createdAt).toLocaleString()}</p></div>
                      <span className={`font-black whitespace-nowrap ml-3 ${t.amountCents >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{t.amountCents >= 0 ? "+" : ""}${(t.amountCents / 100).toFixed(2)}</span>
                    </div>
                  ))}
                  {txs.length === 0 && <p className="text-sm text-slate-400">No transactions yet.</p>}
                </div>
              </div>
            </div>
          )}

          {tab === "referrals" && (
            <div className="space-y-5">
              <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                <h2 className="font-black text-lg flex items-center gap-2"><Gift className="w-5 h-5 text-amber-400" /> Earn 10% on every referral</h2>
                <p className="text-sm text-slate-400 mt-1">Share your link. When your referrals earn, you earn 10% automatically — even while you sleep.</p>
                <div className="mt-5 flex flex-col sm:flex-row gap-2">
                  <input readOnly value={referralLink} className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                  <button onClick={() => { navigator.clipboard.writeText(referralLink); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-[#070B14] font-black text-sm">
                    {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy link</>}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-5">
                  <div className="bg-white/5 rounded-2xl p-4 text-center"><p className="text-2xl font-black">{referrals.length}</p><p className="text-xs text-slate-400 font-bold">REFERRALS</p></div>
                  <div className="bg-white/5 rounded-2xl p-4 text-center"><p className="text-2xl font-black text-emerald-400">${(referralEarnings / 100).toFixed(2)}</p><p className="text-xs text-slate-400 font-bold">EARNED</p></div>
                  <div className="bg-white/5 rounded-2xl p-4 text-center"><p className="text-2xl font-black text-amber-400">{user.referralCode}</p><p className="text-xs text-slate-400 font-bold">YOUR CODE</p></div>
                </div>
              </div>
              <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6">
                <h2 className="font-black text-lg">Your referrals</h2>
                <div className="mt-4 space-y-2">
                  {referrals.map((r: any) => (
                    <div key={r.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 text-sm">
                      <span>{r.name} <span className="text-slate-500">· {r.email}</span></span>
                      <span className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                  {referrals.length === 0 && <p className="text-sm text-slate-400">No referrals yet — share your link to start earning passively.</p>}
                </div>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6 max-w-xl">
              <h2 className="font-black text-lg">Payout settings</h2>
              <p className="text-sm text-slate-400 mt-1">Where your withdrawals are sent.</p>
              <label className="block mt-5">
                <span className="text-xs font-bold text-slate-400 uppercase">Payout email</span>
                <input value={payoutEmail} onChange={e => setPayoutEmail(e.target.value)} className="mt-1.5 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-amber-400/60" />
              </label>
              <label className="block mt-4">
                <span className="text-xs font-bold text-slate-400 uppercase">Preferred method</span>
                <select value={payoutMethod} onChange={e => setPayoutMethod(e.target.value)} className="mt-1.5 w-full bg-[#0D1526] border border-white/10 rounded-xl px-4 py-3 outline-none">
                  <option>PayPal</option><option>Bank transfer</option><option>Crypto</option><option>Cash App</option>
                </select>
              </label>
              <button onClick={savePayout} className="mt-5 w-full py-3.5 rounded-xl bg-amber-400 text-[#070B14] font-black hover:bg-amber-300">Save payout details</button>
              <div className="mt-6 bg-white/5 rounded-2xl p-4 text-sm text-slate-400">
                <p><span className="text-white font-bold">Account:</span> {user.name} · {user.email}</p>
                <p className="mt-1"><span className="text-white font-bold">Member since:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
                <p className="mt-1"><span className="text-white font-bold">Owner contact:</span> nicholasdarbysmithsmith8@gmail.com</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
