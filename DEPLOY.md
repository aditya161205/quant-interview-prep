# Deploying QuantPrep (free): Vercel + Supabase

The app works on **local storage** with zero setup. To add **Google sign-in + a
cloud database** that syncs progress across devices, follow the steps below.
Everything here is on free tiers.

---

## 1. Create the Supabase project (free Postgres + auth)

1. Go to <https://supabase.com> → sign in with GitHub → **New project**.
2. Pick a name, a strong database password, and a region near you. Wait ~2 min
   for it to provision.
3. **Create the tables:** left sidebar → **SQL Editor** → **New query** → paste
   the contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run**. It is safe to re-run; it also
   creates `path_progress` and `path_code`, which store each user's Paths progress and saved code.
4. **Get your keys:** **Project Settings → API**. Copy:
   - **Project URL** → this is `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → this is `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. Enable Google sign-in

1. In Supabase: **Authentication → Providers → Google → enable**. Leave it open;
   you'll paste the Client ID/Secret in a moment.
2. In a new tab, open the **Google Cloud Console** → <https://console.cloud.google.com>:
   - Create (or pick) a project → **APIs & Services → OAuth consent screen** →
     External → fill the app name + your email → save.
   - **APIs & Services → Credentials → Create Credentials → OAuth client ID →
     Web application.**
   - Under **Authorized redirect URIs**, add the callback URL Supabase shows on
     its Google provider screen — it looks like
     `https://<your-project-ref>.supabase.co/auth/v1/callback`.
   - Create → copy the **Client ID** and **Client secret**.
3. Back in Supabase's Google provider screen, paste the Client ID + Secret →
   **Save**.

## 3. Push the code to GitHub

Already done if I pushed it for you (private repo on your account). Otherwise:

```bash
cd quant-interview-prep
gh repo create quant-interview-prep --private --source=. --remote=origin --push
```

## 4. Deploy on Vercel

1. Go to <https://vercel.com> → sign in with GitHub → **Add New… → Project**.
2. Import the `quant-interview-prep` repo. Framework is auto-detected (Next.js).
3. **Environment Variables** — add both:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
4. **Deploy.** You'll get a URL like `https://quant-interview-prep.vercel.app`.

## 5. Point auth at your live URL

1. **Supabase → Authentication → URL Configuration:**
   - **Site URL:** your Vercel URL (e.g. `https://quant-interview-prep.vercel.app`)
   - **Redirect URLs:** add `https://<your-vercel-url>/auth/callback`
     (and `http://localhost:3000/auth/callback` for local dev).
2. Redeploy isn't needed for this change. Open your site, click **Sign in**, and
   your progress will now save to Supabase and sync across devices.

---

### Local development with Supabase

Create `.env.local` (copy from `.env.example`) and fill in the two values, then
`npm run dev`. Without the file, the app simply uses local storage.

---

## Problems bank (locked down)

The 1,082 interview problems live in Supabase and are **never sent to the
browser**. The table is RLS-locked (no client access); only the server `/api`
routes read it, using a service-role key, and answers are checked server-side.

1. **Create the table:** Supabase → SQL Editor → run [`supabase/problems.sql`](supabase/problems.sql).
2. **Import the data:** Supabase → Table Editor → `problems` → **Insert → Import
   data from CSV** → upload `merged_problems.csv` (columns map 1:1).
3. **Add the secret key:** Supabase → Project Settings → API → copy the
   **`service_role`** (secret) key. In **Vercel → Settings → Environment
   Variables** add:
   - `SUPABASE_SERVICE_ROLE_KEY` = that key  *(never expose it client-side)*
4. **Redeploy** (Vercel → Deployments → Redeploy) so the new env var is picked
   up. For local dev, add the same key to `.env.local`.

## Subscriptions (Razorpay)

Pro costs ₹1,499 a month and unlocks: the 80% of problems that are locked (a fixed random 20% stay free),
every Paths step after "Python for quants", and the last four market-making games. **Nothing is locked until
the three Razorpay variables below are set**, so you can deploy first and switch payments on later.

1. **Supabase:** run `supabase/schema.sql` again. It adds the `subscriptions` table.
2. **Razorpay → Account & Settings → API Keys:** generate a key pair (use Test Mode first).
3. **Razorpay → Subscriptions → Plans → Create plan:** monthly, every 1 month, ₹1,499. Copy its `plan_…` id.
4. **Razorpay → Account & Settings → Webhooks → Add:** URL `https://<your-site>/api/billing/webhook`,
   a secret of your choice, and the events `subscription.activated`, `subscription.charged`,
   `subscription.cancelled`, `subscription.halted` and `subscription.completed`.
5. **Vercel → Settings → Environment Variables:** add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
   `RAZORPAY_PLAN_ID` and `RAZORPAY_WEBHOOK_SECRET`, then redeploy.

Test with Razorpay's test keys and test cards, then go live:

1. **Razorpay:** finish account activation (KYC), switch the dashboard to **Live Mode**, and redo steps 2–4 there.
   Keys, plans and webhooks are separate per mode, so the live ones all differ from the test ones.
2. **Vercel:** replace all four `RAZORPAY_*` values with the live ones (`RAZORPAY_KEY_ID` starts `rzp_live_`), then redeploy.
3. **Supabase:** rows in `subscriptions` written in test mode still grant Pro until their `current_end`.
   Delete them before launch if they aren't real customers.

To give an account Pro free, add its Google email to `PRO_EMAILS` (comma-separated) in Vercel and redeploy.

## Moving to Mumbai (ap-south-1 / bom1)

Server code is pinned to Mumbai by `vercel.json` (`"regions": ["bom1"]`). A Supabase project can't change
region, so the database moves to a new project:

1. **Supabase:** create a new project in **South Asia (Mumbai)**. In its SQL Editor run `supabase/schema.sql`,
   then `supabase/problems.sql`. Don't import the problems CSV; the script copies it.
2. **Copy the data:** export `OLD_DB_URL` and `NEW_DB_URL` (see the top of
   [`scripts/migrate-supabase.sh`](scripts/migrate-supabase.sh)), then run `bash scripts/migrate-supabase.sh`.
   It copies auth users, progress, saved code, subscriptions and problems, then prints row counts.
3. **Google sign-in:** in Google Cloud Console add `https://<new-ref>.supabase.co/auth/v1/callback` as a
   redirect URI (keep the old one until the switch is done). In the new project, enable the Google provider
   with the same Client ID/Secret, and set **Authentication → URL Configuration** (Site URL + redirect URLs) as in step 5.
4. **Vercel:** replace `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`
   with the new project's values, then deploy this branch.
5. **Check:** sign in with Google, confirm your progress and Pro status are there, solve a problem.
   Then pause the Tokyo project and keep it as a backup.

Everyone is signed out once (the new project has different signing keys). Razorpay needs no change.
