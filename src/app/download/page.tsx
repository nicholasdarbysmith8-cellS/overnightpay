"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Download, Smartphone, Package, QrCode, CheckCircle2, Globe, Mail, ArrowRight, FileArchive, Share, MonitorSmartphone, Rocket } from "lucide-react";
import InstallPrompt from "@/components/InstallPrompt";

const OWNER = "nicholasdarbysmithsmith8@gmail.com";

export default function DownloadPage() {
  const [origin, setOrigin] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState("");

  useEffect(() => { setOrigin(window.location.origin); }, []);

  async function downloadZip() {
    setDownloading(true);
    setProgress("Building your app package…");
    try {
      const res = await fetch("/api/download");
      if (!res.ok) throw new Error("failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "OvernightPay-App.zip";
      a.click();
      URL.revokeObjectURL(url);
      setProgress("Downloaded ✓ — unzip and follow INSTALL-README.txt inside.");
    } catch {
      setProgress("Something went wrong — try again in a moment.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070B14]">
      <header className="border-b border-white/10 bg-[#070B14]/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center text-[#070B14]"><Moon className="w-4 h-4" /></span>
            <span className="font-black">Overnight<span className="text-amber-400">Pay</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className="hidden sm:inline-flex text-sm font-semibold px-3 py-2 rounded-lg hover:bg-white/10">Dashboard</Link>
            <Link href="/register" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg bg-amber-400 text-[#070B14] hover:bg-amber-300">Start earning <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-black px-3 py-1.5 rounded-full"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> PUBLISHED &amp; LIVE</span>
          <h1 className="text-4xl sm:text-5xl font-black mt-4">Get the OvernightPay app<br /><span className="text-amber-400">in one click.</span></h1>
          <p className="text-slate-400 mt-4 max-w-2xl mx-auto leading-relaxed">Install it on your phone like a native app, download the full app package to run it yourself, or scan the QR code — three ways, all free.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {/* Option 1: Install PWA */}
          <div className="bg-[#0D1526] border-2 border-amber-400/40 rounded-3xl p-6 flex flex-col">
            <span className="w-12 h-12 rounded-2xl bg-amber-400/15 flex items-center justify-center"><Smartphone className="w-6 h-6 text-amber-400" /></span>
            <h2 className="font-black text-lg mt-4">1. Install on phone</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed flex-1">One click — adds OvernightPay to your home screen, works offline, full-screen like a real app. No app store needed.</p>
            <div className="mt-5"><InstallPrompt variant="button" /></div>
            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Android, iPhone &amp; desktop</p>
          </div>

          {/* Option 2: ZIP download */}
          <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6 flex flex-col">
            <span className="w-12 h-12 rounded-2xl bg-emerald-500/15 flex items-center justify-center"><FileArchive className="w-6 h-6 text-emerald-400" /></span>
            <h2 className="font-black text-lg mt-4">2. Download full app</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed flex-1">The complete app source as a ZIP — run it on your own computer or publish it anywhere. Includes install guide &amp; publish checklist.</p>
            <button onClick={downloadZip} disabled={downloading} className="mt-5 w-full py-3.5 rounded-xl bg-emerald-500 text-white font-black flex items-center justify-center gap-2 hover:bg-emerald-400 disabled:opacity-60">
              <Download className="w-5 h-5" /> {downloading ? "Building…" : "Download .ZIP — one click"}
            </button>
            {progress && <p className="text-xs text-emerald-400 mt-3 text-center">{progress}</p>}
            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5"><Package className="w-3.5 h-3.5" /> OvernightPay-App.zip · full source</p>
          </div>

          {/* Option 3: QR */}
          <div className="bg-[#0D1526] border border-white/10 rounded-3xl p-6 flex flex-col items-center text-center">
            <span className="w-12 h-12 rounded-2xl bg-sky-500/15 flex items-center justify-center"><QrCode className="w-6 h-6 text-sky-400" /></span>
            <h2 className="font-black text-lg mt-4">3. Scan to open</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">Point your phone camera at the code to open the app instantly.</p>
            <div className="mt-5 bg-white rounded-2xl p-2">
              {origin ? <img src={`/api/qr?url=${encodeURIComponent(origin + "/download")}`} alt="QR code to download OvernightPay" className="w-36 h-36" /> : <div className="w-36 h-36 bg-slate-200 rounded-xl" />}
            </div>
            <p className="text-xs text-slate-500 mt-3">Works on any phone camera</p>
          </div>
        </div>

        {/* How to publish */}
        <div className="mt-10 bg-[#0D1526] border border-white/10 rounded-3xl p-6 sm:p-8">
          <h2 className="font-black text-xl flex items-center gap-2"><Rocket className="w-5 h-5 text-amber-400" /> Publish the app yourself — free, in 2 minutes</h2>
          <div className="grid sm:grid-cols-3 gap-4 mt-6">
            {[
              { icon: FileArchive, t: "Download the ZIP", d: "Click option 2 above. You get the full app + INSTALL-README.txt." },
              { icon: Globe, t: "Deploy free on Vercel", d: "Push the folder to GitHub, import at vercel.com, add a free Neon Postgres DATABASE_URL. Done — public URL." },
              { icon: MonitorSmartphone, t: "Install on phones", d: "Open your URL on any phone → Install prompt / Add to Home Screen. It's a real app now." },
            ].map((s, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-5">
                <s.icon className="w-6 h-6 text-amber-400" />
                <p className="font-black mt-3 text-sm">{s.t}</p>
                <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button onClick={downloadZip} disabled={downloading} className="flex-1 py-3.5 rounded-xl bg-amber-400 text-[#070B14] font-black flex items-center justify-center gap-2 hover:bg-amber-300 disabled:opacity-60"><Download className="w-5 h-5" /> Download app package now</button>
            <a href={`mailto:${OWNER}`} className="flex-1 py-3.5 rounded-xl bg-white/5 border border-white/15 font-bold flex items-center justify-center gap-2"><Mail className="w-4 h-4" /> {OWNER}</a>
          </div>
        </div>

        {/* iOS help */}
        <div className="mt-6 bg-white/[0.03] border border-white/10 rounded-3xl p-6 flex gap-4">
          <Share className="w-6 h-6 text-amber-400 shrink-0 mt-1" />
          <div>
            <p className="font-black">iPhone install steps</p>
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">Open this page in Safari → tap the <b className="text-white">Share</b> button → <b className="text-white">"Add to Home Screen"</b> → OvernightPay appears on your home screen as a full app with its own icon.</p>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
        OvernightPay © 2026 · Owner: {OWNER} · <Link href="/" className="text-amber-400 font-bold">Back to site →</Link>
      </footer>
      <InstallPrompt variant="banner" />
    </div>
  );
}
