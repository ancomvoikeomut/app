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
- No Supabase project has been created or connected yet; authentication, uploads, review, and persistent study data are therefore not active.
- Public guest learning is implemented: the library includes original demo chapters and quizzes without Supabase, and guests can view, answer, and check answers without signing in. Demo progress is stored in the browser's local storage.
- The public navigation no longer shows an account/login link. Authentication remains scoped to contributions and admin tools; Supabase is still needed for those flows and for published community content.

## Remaining work to complete the MVP

1. Create a Supabase project, then run `supabase/schema.sql` in its SQL Editor.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel's project environment variables.
3. Configure Supabase Auth Site URL and redirect URL for `https://on-thi-web.vercel.app/auth/callback`.
4. Redeploy, then verify guest access to published community content, contribution upload, admin review, and quiz flows.
5. Create the first admin by following the SQL instructions in `README.md`.
6. Do not put credentials, API keys, or Supabase secrets in this file or commit them to Git.
