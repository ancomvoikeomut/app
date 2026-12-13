# Handoff: Ôn Thi web

Use this note to continue the Ôn Thi project in a new chat. Read it before taking action.

## Project

- Local workspace: `C:\Users\Admin\Documents\web`
- GitHub repo: https://github.com/ancomvoikeomut/app
- Branch: `main`
- Latest pushed commit: `eb6d37e` — `Show setup guidance without Supabase config`
- Vercel project: `on-thi-web`
- Live site: https://on-thi-web.vercel.app
- Vercel project dashboard: https://vercel.com/nguyn-3e0b/on-thi-web
- Framework: Next.js App Router, deployed on Vercel.

## What is done

- Built the Next.js + Supabase MVP and pushed it to GitHub.
- Production deployment is live. Homepage, `/library`, `/login`, and `/dashboard` return HTTP 200.
- Vercel CLI is installed and authenticated. A direct CLI production deploy works.
- Vercel Git integration is connected to `ancomvoikeomut/app`; verified with `vercel project inspect on-thi-web --json`. Production branch is `main`, so pushes to `main` should trigger production deployments.
- Build and lint passed for the latest source.
- Pages show a friendly setup message when Supabase environment variables are missing.
- No Supabase project has been created or connected yet; authentication, uploads, review, and persistent study data are therefore not active.

## Remaining work to complete the MVP

1. Verify auto-deploy by pushing this handoff update and checking the resulting Vercel deployment.
2. Create a Supabase project, then run `supabase/schema.sql` in its SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel's project environment variables.
4. Configure Supabase Auth Site URL and redirect URL for `https://on-thi-web.vercel.app/auth/callback`.
5. Redeploy, then verify registration/login, public library, file upload, admin review, and quiz flows.
6. Create the first admin by following the SQL instructions in `README.md`.
7. Do not put credentials, API keys, or Supabase secrets in this file or commit them to Git.
