# Handoff: Ôn Thi web

Use this note to continue the Ôn Thi project in a new chat. Read it before taking action.

## Project

- Local workspace: `C:\Users\Admin\Documents\web`
- GitHub repo: https://github.com/ancomvoikeomut/app
- Production branch: `main`
- Vercel project: `on-thi-web`
- Live site: https://on-thi-web.vercel.app
- Vercel project dashboard: https://vercel.com/nguyn-3e0b/on-thi-web
- Framework: Next.js App Router, deployed on Vercel.

## What is done

- Built the Next.js + Supabase MVP and pushed it to GitHub.
- Production deployment is live. Homepage, `/library`, `/login`, and `/dashboard` return HTTP 200.
- Vercel CLI is installed and authenticated. A direct CLI production deploy works.
- Vercel Git integration is connected to `ancomvoikeomut/app`; verified with `vercel project inspect on-thi-web --json`. Production branch is `main`, so pushes to `main` should trigger production deployments.
- Git-based auto-deploy was verified: pushing the handoff update created a production deployment that reached `Ready`.
- Guest-learning release `c464ea7` is deployed to production and Ready. The live homepage, `/library`, and `/study/demo-study-planning` return HTTP 200; the library and quiz content were verified without Supabase configured.
- Build and lint passed; local smoke tests passed for the homepage, guest library, and demo quiz.
- Supabase Free has been provisioned in Singapore as Vercel Marketplace resource `on-thi-web-supabase` and connected to Vercel project `on-thi-web`. The two required app env keys are present in Production, Preview, and Development; local env pull and name-only verification passed (2 required, 19 present). The schema is applied and verified: 3 app tables, RLS on all 3, 11 expected policies, private Storage bucket, and signup trigger.
- Public guest learning is implemented: the library includes original demo chapters and quizzes without Supabase, and guests can view, answer, and check answers without signing in. Demo progress is stored in the browser's local storage.
- The public navigation no longer shows an account/login link. Authentication remains scoped to contributions and admin tools; Supabase is still needed for those flows and for published community content.
- Setup in progress (2026-12-14): Supabase Free resource `on-thi-web-supabase` was provisioned in Singapore (`sin1`) and connected to project `on-thi-web`. User reviewed/accepted required terms and later confirmed Supabase is connected. Vercel has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in all built-in environments; local env pull succeeded and the template check found 2 required keys, 0 missing. `supabase/schema.sql` was applied atomically via local `psql` after a read-only preflight showed 0 app tables. Verification passed: 3 app tables, RLS on all 3, 11 expected policies, private `study-outlines` bucket, and signup trigger. `npm run build` passed with `.env.local`; local `/library`, `/study/demo-study-planning`, and `/login` returned HTTP 200 with Supabase configured. Supabase Auth Site URL is `https://on-thi-web.vercel.app`; its redirect allowlist contains `https://on-thi-web.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`. Next publish the current repository changes so Vercel can deploy with the Supabase environment, then verify production flows. `.env.local` is ignored and contains credentials; never copy its values to this file or Git.

## Local changes not yet committed

- `.gitignore`: Vercel added `.vercel`; the redundant broad `.env*` pattern was removed to preserve the existing `.env.example` exception.
- `HANDOFF.md`: records Supabase provisioning, env verification, and the pause point.
- `.env.local` is ignored and contains Vercel/Supabase environment values; do not stage or print it.

## Remaining work to complete the MVP

1. Publish the pending `.gitignore` and handoff updates to `main` so Vercel deploys with Supabase configured; then verify the deployment.
2. Verify guest access to published community content, contribution upload, admin review, and quiz flows.
3. Create the first admin by following the SQL instructions in `README.md`.
4. Do not put credentials, API keys, or Supabase secrets in this file or commit them to Git.
