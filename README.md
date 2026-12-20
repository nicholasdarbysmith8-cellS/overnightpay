# OvernightPay

Full-stack Next.js app with PostgreSQL/Drizzle, accounts, tasks, wallet, referrals, admin controls, PWA install support, and a downloadable app package.

## Fastest public publishing path: Vercel + Neon

GitHub Pages and static-only hosting will **not** work because this app needs server routes and PostgreSQL. Use a Next.js host such as Vercel and a hosted Postgres provider such as Neon.

### 1. Create the hosted database

1. Create a free account at [Neon](https://neon.tech) and create a project.
2. Open the Neon **SQL Editor**.
3. Copy the entire contents of [`drizzle/0000_init.sql`](./drizzle/0000_init.sql) into a new query and run it. This creates all six tables and their relationships.
4. In Neon, open **Connect** and copy your PostgreSQL connection string. For the deployed app, use Neon's pooled connection string when available. Keep it private.

Alternative: Supabase also works. Run the same SQL file in its SQL Editor and copy its Postgres connection string.

### 2. Put the app on GitHub

Create a repository at [github.com/new](https://github.com/new), then run these commands from the project folder:

```bash
git init
git add .
git commit -m "Initial OvernightPay app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

Replace `YOUR_USERNAME/YOUR_REPO` with your repository path. If Git asks for authentication, use GitHub's sign-in flow or a personal access token as instructed by GitHub.

**Security check:** `.gitignore` excludes `.env`, `node_modules`, and `.next`. Confirm `git status` does not list `.env` before pushing. Never publish database passwords, session secrets, or PayPal secrets.

### 3. Deploy on Vercel

1. Create an account at [Vercel](https://vercel.com).
2. Choose **Add New → Project** and import your GitHub repository.
3. Vercel should detect **Next.js** automatically. Keep the default build command (`npm run build`).
4. Before deploying, open **Environment Variables** and add all three:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Your private Neon/Supabase connection string |
| `SESSION_SECRET` | A long random string used to sign login sessions |
| `OWNER_PASSWORD` | Your private owner/admin password |

You can generate a session secret locally with:

```bash
openssl rand -hex 32
```

5. Click **Deploy** and wait for the build to finish.

### 4. Verify the public app

Open these URLs, replacing the domain with your Vercel domain:

- `https://YOUR-PROJECT.vercel.app/api/health` — should return `{"ok":true}`.
- `https://YOUR-PROJECT.vercel.app/` — the landing page also triggers initial owner/task seeding through its API calls.
- `https://YOUR-PROJECT.vercel.app/register` — the link to send a friend for testing.
- `https://YOUR-PROJECT.vercel.app/download` — install/download page.

Owner login email: `nicholasdarbysmithsmith8@gmail.com`  
Owner password: the private `OWNER_PASSWORD` value you set in Vercel.

If the site shows a database error, check Vercel's **Functions/Logs**, confirm all three environment variables, and confirm the SQL script ran successfully in Neon.

### 5. Publish updates

```bash
git add .
git commit -m "Update OvernightPay"
git push
```

Vercel normally redeploys automatically after each push. Database schema changes also require a new Drizzle migration or `npx drizzle-kit push` against the hosted database.

## Optional custom domain

In Vercel, open **Project → Settings → Domains**, add your domain, and follow the DNS instructions. HTTPS is managed by Vercel.

## PayPal and revenue

Publishing the app does not connect PayPal or create revenue. The admin PayPal.me setting is for manual payment links only. Automatic checkout/payouts require a PayPal Business REST app, server-side credentials, and payment/webhook handling. Do not put PayPal secrets in `NEXT_PUBLIC_*` variables or browser code.

Provider free tiers and limits can change; review Vercel/Neon's current terms before launch.
