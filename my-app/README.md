# FindIt — Campus Lost & Found Portal

A full-stack Lost & Found portal built with **Next.js (App Router)**, **Tailwind CSS**, **Supabase** (Auth + Postgres), and a **Gemini AI Assistant**.

## Features

- **Live Recovery Feed (`/`)**: Real-time items synced from Supabase with search, category/status filters, sort controls, tactile report cards, and modals for filing new reports or viewing handover details.
- **Authentication (`/auth/login`, `/auth/sign-up`)**: Email/password sign-in, Google & GitHub OAuth via Supabase, password reset flow, and a one-click sample account button (`johndoe@example.com`).
- **Protected Account Dashboard (`/protected`)**: Displays verified user session details and handover guidelines.
- **FindIt AI Assistant**: Floating Gemini-powered assistant (`/api/assistant`) that reads active database reports to help students search items, draft descriptions, and follow safe handover practices.
- **Light & Dark Theme**: System-aware theme switcher powered by `next-themes` and a single Tailwind stylesheet (`app/globals.css`).

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS (`app/globals.css`) + `lucide-react`
- **Backend & Auth**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- **AI**: Google Gemini API (`gemini-2.5-flash` via server-side `/api/assistant`)

## Getting Started Locally

1. **Install dependencies**:
   ```bash
   cd my-app
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   GEMINI_API_KEY=your-gemini-api-key
   ```

3. **Set up Supabase**:
   - Create the `items` and `profiles` tables with Row Level Security policies in the Supabase SQL Editor.
   - Under **Authentication → URL Configuration**, add `http://localhost:3000/protected` and `http://localhost:3000/auth/confirm` to **Redirect URLs**.

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Deploying on Vercel

1. Import your GitHub repository in Vercel.
2. Set **Root Directory** to `my-app` under **Settings → Build and Deployment**.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `GEMINI_API_KEY` under **Settings → Environment Variables**.
4. Add your production Vercel URL (`https://your-app.vercel.app/protected`) to **Supabase → Authentication → URL Configuration → Redirect URLs**.
