import { NextResponse } from "next/server";
import JSZip from "jszip";
import { readdir, readFile, stat } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const SKIP_DIRS = new Set(["node_modules", ".next", ".git", ".turbo"]);
const SKIP_FILES = new Set([".env", "next-env.d.ts"]);
const MAX_FILE_BYTES = 2 * 1024 * 1024;

async function walk(dir: string, base: string, zip: JSZip) {
  const entries = await readdir(dir);
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry) || SKIP_FILES.has(entry)) continue;
    const full = path.join(dir, entry);
    const rel = path.relative(base, full);
    const info = await stat(full);
    if (info.isDirectory()) {
      await walk(full, base, zip);
    } else if (info.size <= MAX_FILE_BYTES) {
      const data = await readFile(full);
      zip.file(rel, data);
    }
  }
}

export async function GET() {
  try {
    const root = process.cwd();
    const zip = new JSZip();
    const appFolder = zip.folder("OvernightPay-App");
    if (!appFolder) throw new Error("zip init failed");

    await walk(root, root, appFolder);

    // Add install guide + env template + publish checklist
    appFolder.file("INSTALL-README.txt", [
      "================================================",
      "  OvernightPay — One-Click Install Guide",
      "  Owner: nicholasdarbysmithsmith8@gmail.com",
      "================================================",
      "",
      "OPTION A — Run it on your own computer (5 minutes):",
      "  1. Install Node.js 20+ from https://nodejs.org",
      "  2. Open this folder in a terminal",
      "  3. Run:  npm install",
      "  4. Copy .env.example to .env and set DATABASE_URL, SESSION_SECRET,",
      "     and OWNER_PASSWORD (free Postgres: https://neon.tech or https://supabase.com)",
      "  5. Run:  npx drizzle-kit push",
      "  6. Run:  npm run build && npm run start",
      "  7. Open http://localhost:3000 — your app is live!",
      "",
      "OPTION B — Publish on the internet (Vercel + Neon):",
      "  1. In Neon SQL Editor, run the included drizzle/0000_init.sql script",
      "  2. Push this folder to GitHub (.env is excluded by .gitignore)",
      "  3. Import the repo at https://vercel.com",
      "  4. Add DATABASE_URL, SESSION_SECRET and OWNER_PASSWORD as Environment Variables",
      "  5. Deploy, then open /api/health and /register",
      "  Full step-by-step guide: README.md",
      "",
      "OPTION C — Install as a phone app (no store needed):",
      "  1. Open the published site on your phone browser",
      "  2. Android/Chrome: tap 'Install app' prompt or menu > Install",
      "  3. iPhone/Safari: Share > Add to Home Screen",
      "",
      "OWNER LOGIN:",
      "  Email:    nicholasdarbysmithsmith8@gmail.com",
      "  Password: Set OWNER_PASSWORD in your .env file before first run.",
      "  Never commit .env or share your owner password publicly.",
      "",
      "Made with Next.js + PostgreSQL + Drizzle ORM.",
    ].join("\n"));

    appFolder.file(".env.example", [
      "DATABASE_URL=postgresql://user:password@host:5432/app_db",
      "SESSION_SECRET=change-this-to-a-long-random-string",
      "OWNER_PASSWORD=choose-a-private-owner-password",
      "",
    ].join("\n"));

    appFolder.file("PUBLISH-CHECKLIST.txt", [
      "PUBLISH CHECKLIST — OvernightPay",
      "=================================",
      "[x] App built (Next.js full-stack, PostgreSQL)",
      "[x] PWA installable (manifest + service worker + icons)",
      "[x] One-click ZIP download (this file)",
      "[x] Owner account tied to nicholasdarbysmithsmith8@gmail.com",
      "[x] Deployment guide (README.md) and database SQL script included",
      "[ ] Deploy to Vercel with Neon/Supabase PostgreSQL for a public URL",
      "[ ] Connect PayPal/Stripe payouts to owner email",
      "[ ] Add Google AdSense for passive ad revenue",
      "[ ] Share referral link on social media to grow users",
    ].join("\n"));

    const buffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="OvernightPay-App.zip"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("download error", err);
    return NextResponse.json({ error: "Could not build download. Try again." }, { status: 500 });
  }
}
