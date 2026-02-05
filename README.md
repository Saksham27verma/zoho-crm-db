Zoho-style **Visitor Database** UI built with **Next.js + Tailwind + Supabase (SSR)**.

## Getting Started

1) Create `.env.local` (copy from `.env.local.example`) and fill in your Supabase project values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

2) Install + run the dev server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## App Routes

- **`/visitors`**: table view of visitors stored in your Supabase `visitors` table (preserved data, no create flow)
- **`/visitors/[id]`**: Zoho-style “Visitor Details” page (SSR fetch by id)

## Notes

- Data fetching uses `@supabase/ssr` via `src/lib/supabase/server.ts`.
- The details UI is composed from reusable `DetailField` rows to match the Zoho look.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

### 1. Push to GitHub

```bash
# Create a new repo on GitHub (e.g. zoho-crm-db), then:
git remote add origin https://github.com/YOUR_USERNAME/zoho-crm-db.git
git push -u origin main
```

### 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. Import your GitHub repo (e.g. `zoho-crm-db`).
3. Leave **Build Command** and **Output Directory** as default (Vercel detects Next.js).
4. Before deploying, add **Environment Variables** (same as `.env.local`):

| Name | Value | Notes |
|------|--------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | From Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon/public key | Same place |
| `SUPABASE_SERVICE_ROLE_KEY` | Your service_role secret | Required for reading visitors (RLS bypass) |
| `VISITORS_TABLE` | e.g. `zoho_visitor_table` or `visitors` | Your table name |
| `APP_ALLOWED_EMAILS` | Comma-separated emails | Who can sign in (e.g. `you@company.com`) |
| `NEXT_PUBLIC_APP_URL` | **https://your-app.vercel.app** | Your Vercel app URL (set after first deploy, then redeploy) |

5. Deploy. After the first deploy, copy your app URL (e.g. `https://zoho-crm-db.vercel.app`), set `NEXT_PUBLIC_APP_URL` to that URL in Vercel → Project → Settings → Environment Variables, then redeploy.

### 3. Supabase redirect URL

In **Supabase Dashboard** → **Authentication** → **URL Configuration** → **Redirect URLs**, add:

- `https://your-app.vercel.app/login/callback`  
  (use your real Vercel URL)

Otherwise magic-link sign-in will fail in production.
