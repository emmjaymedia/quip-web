# Quip · web

A quiet place to say what's heavy. Next.js 16 (App Router) + Supabase, hosted on Vercel.

This release uses **scripted replies** and rules-based safety screening. The AI listener, agent tools and full legal policies come in the next phase.

## What's in it

| Area | Routes |
| --- | --- |
| Landing | `/` |
| Talk to Quip (modes, 2 guest replies → 10/day members, support takeover, saved chats) | `/talk`, `/talk/[id]`, `POST /api/chat` |
| Rooms (alias posts, replies, hide, report, delete own, personal-info check, risky posts held) | `/rooms`, `/rooms/new`, `/rooms/[id]`, `/rooms/submitted` |
| Rituals | `/rituals`, `/rituals/breathe`, `/rituals/set-it-down` |
| Lantern sky (one line a day, 24h fade, send warmth, no counts) | `/lanterns` |
| Help | `/help` (resources from `support_resources`) |
| Contributions | `/lamp`, `/lamp/thanks` |
| Accounts (magic link, 18+) | `/join`, `/sign-in`, `/check-email`, `/under-18`, `/auth/callback` |
| My space (saved chats, posts, export JSON, appeals, delete account) | `/me`, `/api/me/export` |
| Moderation console (reports, held items, appeals, audit log, suspend) | `/console` |
| Policy summaries | `/rules`, `/privacy`, `/terms` |
| Comfort (theme, text size, motion), quick exit (Esc ×2) | `/comfort`, every page |

Design tokens in `src/app/globals.css` mirror the Figma "Dusk & Paper" system.

## Data model and security

`supabase/migrations/0001_init.sql` creates every table with **RLS on and no client policies**. The browser never touches tables; all reads and writes run on the server with the service-role key (`src/lib/supabase/admin.ts`) and return only the columns pages need. The anon key is used only for auth.

Guest reply allowance is a signed (HMAC) cookie; member allowance is an atomic `reserve_reply()` function.

## Setup

1. Create a Supabase project. In the SQL editor run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`.
2. Supabase → Authentication → URL configuration: set **Site URL** to your domain and add `https://YOUR-DOMAIN/auth/callback` (and `http://localhost:3000/auth/callback`) to redirect URLs.
3. Copy `.env.example` to `.env.local` and fill it in. Set the same variables in Vercel → Project → Settings → Environment Variables.
4. `npm install && npm run dev`
5. Sign in once, then make yourself an admin:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

Without Supabase variables the app runs in **preview mode**: chat, rituals and all pages work; accounts, posting and saving show a notice.

## Before public launch

- Replace the scripted replies (`src/lib/scripts.ts`) and regex screening (`src/lib/screening.ts`) with the AI listener and a model-based risk check.
- Add verified country crisis lines to `support_resources` (set `verified_at`).
- Publish the full Privacy Policy and Terms; set real figures in `LAMP_COSTS` (`src/lib/config.ts`) and `NEXT_PUBLIC_LAMP_URL`.
- Configure a custom SMTP sender in Supabase for sign-in emails.
