"use client";
import { useEffect, useState } from "react";
import { Download, X, Smartphone, MonitorSmartphone, Share, CheckCircle2 } from "lucide-react";

export default function InstallPrompt({ variant = "banner" }: { variant?: "banner" | "button" }) {
  const [deferred, setDeferred] = useState<any>(null);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true;
    setIsStandalone(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const handler = (e: any) => { e.preventDefault(); setDeferred(e); };
    window.addEventListener("beforeinstallprompt", handler);
    const installedHandler = () => setInstalled(true);
    window.addEventListener("appinstalled", installedHandler);
    return () => { window.removeEventListener("beforeinstallprompt", handler); window.removeEventListener("appinstalled", installedHandler); };
  }, []);

  async function install() {
    if (deferred) {
      deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setDeferred(null);
    } else if (isIos) {
      setShowIosHelp(true);
    } else {
      // Fallback: send to download page
      window.location.href = "/download";
    }
  }

  if (isStandalone || installed) {
    if (variant === "button") return <span className="inline-flex items-center gap-2 text-emerald-400 font-bold text-sm"><CheckCircle2 className="w-4 h-4" /> App installed ✓</span>;
    return null;
  }
  if (dismissed && variant === "banner") return null;

  if (variant === "button") {
    return (
      <div>
        <button onClick={install} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 text-white font-black text-sm hover:bg-emerald-400">
          <Download className="w-4 h-4" /> Install app — one click
        </button>
        {showIosHelp && (
          <div className="mt-3 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-slate-300 flex gap-3">
            <Share className="w-5 h-5 text-amber-400 shrink-0" />
            <p>On iPhone: tap the <b>Share</b> button in Safari, then <b>"Add to Home Screen"</b> — OvernightPay installs like a native app.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 bg-[#0D1526] border border-amber-400/30 rounded-3xl p-5 shadow-2xl">
      <button onClick={() => setDismissed(true)} className="absolute top-3 right-3 text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
      <div className="flex gap-3">
        <span className="w-11 h-11 rounded-2xl bg-amber-400/15 flex items-center justify-center shrink-0"><Smartphone className="w-5 h-5 text-amber-400" /></span>
        <div>
          <p className="font-black text-sm">Install OvernightPay as an app</p>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">One click — works offline, full-screen, on your home screen like a native app.</p>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button onClick={install} className="flex-1 py-2.5 rounded-xl bg-amber-400 text-[#070B14] font-black text-sm flex items-center justify-center gap-1.5"><Download className="w-4 h-4" /> Install now</button>
        <a href="/download" className="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/15 font-bold text-sm flex items-center justify-center gap-1.5"><MonitorSmartphone className="w-4 h-4" /> Download</a>
      </div>
      {showIosHelp && <p className="text-xs text-slate-400 mt-3">iPhone: tap Share → "Add to Home Screen".</p>}
    </div>
  );
}
