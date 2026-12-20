import JSZip from "jszip";
import { readdirSync, statSync, readFileSync, writeFileSync } from "fs";
import path from "path";

const ROOT = process.cwd();
const SKIP_DIRS = new Set(["node_modules", ".next", ".git", ".turbo", ".vercel"]);
const SKIP_FILES = new Set([".env", ".env.local", "next-env.d.ts", "package-lock.json"]);
const MAX_FILE_BYTES = 2 * 1024 * 1024;

function walk(dir, zip) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry) || SKIP_FILES.has(entry)) continue;
    const full = path.join(dir, entry);
    const rel = path.relative(ROOT, full);
    const info = statSync(full);
    if (info.isDirectory()) {
      walk(full, zip);
    } else if (info.size <= MAX_FILE_BYTES) {
      zip.file(rel, readFileSync(full));
    }
  }
}

const zip = new JSZip();
walk(ROOT, zip);

zip.file(
  "START-HERE.txt",
  [
    "OvernightPay - app source files",
    "Owner email: nicholasdarbysmithsmith8@gmail.com",
    "",
    "WHAT THIS IS",
    "  The complete source code for the OvernightPay Next.js app.",
    "  No secrets are included (.env is intentionally excluded).",
    "",
    "GOAL: get these files into your GitHub repo 'overnightpay'",
    "",
    "OPTION 1 - Upload via GitHub website (no terminal needed)",
    "  1. Unzip this archive. You get a folder with package.json, src/, public/, drizzle/ etc.",
    "  2. Open https://github.com/nicholasdarbysmith8-cellS/overnightpay",
    "  3. Click 'Add file' > 'Upload files'",
    "  4. Open the unzipped folder, select EVERYTHING INSIDE it (Ctrl+A / Cmd+A)",
    "  5. Drag that selection into the GitHub upload box",
    "     Use Chrome or Edge so folders keep their structure.",
    "  6. Commit title: 'Add OvernightPay app' > click 'Commit changes'",
    "",
    "OPTION 2 - Git command line",
    "  Unzip into an empty folder, then inside that folder run:",
    "    git init",
    "    git add .",
    "    git commit -m \"Add OvernightPay app\"",
    "    git branch -M main",
    "    git remote add origin https://github.com/nicholasdarbysmith8-cellS/overnightpay.git",
    "    git push -u origin main --force",
    "",
    "AFTER THE FILES ARE ON GITHUB - deploy",
    "  1. Neon (https://neon.tech): create project, open SQL Editor,",
    "     paste and run drizzle/0000_init.sql, then copy the connection string.",
    "  2. Vercel (https://vercel.com): import the repo, add env vars:",
    "       DATABASE_URL     = your Neon connection string",
    "       SESSION_SECRET   = long random string",
    "       OWNER_PASSWORD   = your private admin password",
    "  3. Deploy, then check https://YOUR-APP.vercel.app/api/health returns {\"ok\":true}",
    "",
    "Full details are in README.md.",
  ].join("\n")
);

const buf = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
writeFileSync("/tmp/OvernightPay-App.zip", buf);
console.log("WROTE /tmp/OvernightPay-App.zip bytes=" + buf.length);
