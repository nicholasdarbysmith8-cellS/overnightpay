"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, Mail, Lock, User, ArrowRight, AlertCircle, Gift, Ticket } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password, referralCode }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-[#070B14] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <span className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center text-[#070B14]"><Moon className="w-5 h-5" /></span>
          <span className="font-black text-lg">Overnight<span className="text-amber-400">Pay</span></span>
        </Link>
        <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-7">
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3.5 py-3 text-sm text-emerald-300">
            <Gift className="w-4 h-4 shrink-0" /> You get a <b>$5.00 welcome bonus</b> instantly on signup.
          </div>
          <h1 className="text-2xl font-black mt-5">Start earning tonight</h1>
          <p className="text-sm text-slate-400 mt-1">Free forever. No investment. Withdraw from $10.</p>
          {error && <div className="mt-4 flex gap-2 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm rounded-xl px-3.5 py-3"><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{error}</div>}
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full name</span>
              <span className="mt-1.5 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 focus-within:border-amber-400/60">
                <User className="w-4 h-4 text-slate-400" />
                <input value={name} onChange={e => setName(e.target.value)} required placeholder="Your name" className="bg-transparent outline-none w-full text-sm" />
              </span>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</span>
              <span className="mt-1.5 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 focus-within:border-amber-400/60">
                <Mail className="w-4 h-4 text-slate-400" />
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder="you@example.com" className="bg-transparent outline-none w-full text-sm" />
              </span>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Password</span>
              <span className="mt-1.5 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 focus-within:border-amber-400/60">
                <Lock className="w-4 h-4 text-slate-400" />
                <input value={password} onChange={e => setPassword(e.target.value)} type="password" required minLength={6} placeholder="6+ characters" className="bg-transparent outline-none w-full text-sm" />
              </span>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Referral code <span className="normal-case font-normal">(optional — earn 10% commission)</span></span>
              <span className="mt-1.5 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 focus-within:border-amber-400/60">
                <Ticket className="w-4 h-4 text-slate-400" />
                <input value={referralCode} onChange={e => setReferralCode(e.target.value)} placeholder="OP-XXXXXX" className="bg-transparent outline-none w-full text-sm uppercase" />
              </span>
            </label>
            <button disabled={loading} className="w-full py-3.5 rounded-xl bg-amber-400 text-[#070B14] font-black flex items-center justify-center gap-2 hover:bg-amber-300 disabled:opacity-60">
              {loading ? "Creating account…" : <>Create account & claim $5 <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
          <p className="text-center text-sm text-slate-400 mt-5">Already have an account? <Link href="/login" className="text-amber-400 font-bold">Log in →</Link></p>
        </div>
      </div>
    </div>
  );
}
