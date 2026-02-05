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

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
