# 🚀 Daily Growth Digest 📊

> **A blazing-fast, server-rendered MVP for tracking daily user growth and automating email reports.**

Built for modern product teams, this project combines the raw performance of the **Next.js 14 App Router** with the instant backend power of **Supabase** and the developer-first email delivery of **Resend**. 

No bloated client-side fetching. No messy `useEffect` hooks. Just pure server components, edge compute, and a breathtakingly clean UI. ✨

---

## ⚡ Tech Stack & Tooling

This project showcases up-to-date, best-practice implementations of the modern web stack:

*   **[Next.js 14 (App Router)](https://nextjs.org/)**: Utilizing pure React Server Components (RSC) for zero-JS data fetching and optimal SEO.
*   **[Supabase](https://supabase.com/)**: 
    *   **Postgres Database**: Rock-solid relational data with Row Level Security (RLS) enabled by default.
    *   **`@supabase/ssr`**: The modern, cookie-aware authentication and data-fetching client designed specifically for Next.js Server Components.
*   **[Deno Edge Functions](https://supabase.com/docs/guides/functions)**: Blazing fast, globally distributed serverless functions running on Deno (via Supabase) to execute the daily CRON job.
*   **[Resend](https://resend.com/)**: Developer-centric API used within the Edge Function to instantly compile and fire off beautifully structured HTML emails.
*   **[Tailwind CSS v4](https://tailwindcss.com/)**: For rapid, highly-customizable styling with glassmorphic effects tailored to a premium dark-mode aesthetic. 
*   **[Lucide React](https://lucide.dev/)**: Beautiful, consistent, and clean iconography.

---

## 🏗️ Architecture at a Glance

1.  **The Database (`users` & `digest_log`)**: Lives entirely in Supabase's managed Postgres instance. Access is tightly controlled via RLS policies.
2.  **The Dashboard (`app/page.tsx`)**: A server-rendered UI that directly queries Supabase during the render pass. No loading spinners, just instant data delivered straight as HTML.
3.  **The Automation (`supabase/functions/daily-digest/`)**: A dedicated Deno-powered Edge Function that:
    *   Wakes up securely.
    *   Queries the last 24 hours of signups.
    *   Compiles a dynamic HTML digest table.
    *   Fires the payload to Resend.
    *   Logs the success/failure back into the `digest_log` table.

---

## 🏃‍♂️ Running Locally

Because this project leverages Cloud Supabase, **Docker is NOT required.**

### 1. Database Setup
Copy the contents of `supabase/migrations/001_initial_schema.sql` and run it in your Supabase project's SQL Editor to set up the tables and security policies.

### 2. Environment Variables
Rename `.env.local.example` (or configure your `.env.local`) with your keys:
```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
RESEND_API_KEY=your-resend-key
DIGEST_RECIPIENT=your-email@example.com
```

### 3. Install & Go
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) and watch the metrics flow. 🌊

---

## 🛠️ Deploying the Edge Function

To activate the automated email sender, push the Deno function to your Supabase project using the Supabase CLI:

```bash
# Set your secrets remotely
supabase secrets set RESEND_API_KEY=your-resend-key
supabase secrets set DIGEST_RECIPIENT=your-email@example.com

# Deploy the function
supabase functions deploy daily-digest
```

## 🤝 Contributing
Issues and Pull Requests are always welcome! Let's build the fastest, most reliable MVP templates together. 
