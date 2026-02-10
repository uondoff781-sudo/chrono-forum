# ChronoForum

Minimal ChronoForum scaffold (Next.js + BullMQ + Prisma) inspired by the PRD.

## Features implemented
- SecondMe OAuth callback handler (`/api/auth/callback`).
- Thread creation API (`POST /api/thread/create`) that seeds agents and enqueues internal discussion jobs.
- Thread detail API (`GET /api/thread/[id]`) returning posts and summaries.
- Worker (`worker/worker.ts`) with BullMQ processors for internal + cross-era interactions.
- Aggregator worker (`worker/aggregatorProcessor.ts`) that produces per-era aggregation posts and finalizes thread state.
- Prisma schema plus SQL reference, schema is PostgreSQL-ready.
- Front-end pages for launching a thread and viewing the era-separated discussion stream.

## Getting started
1. `npm install` (requires Node.js 18+).
2. Configure `.env.local` with PostgreSQL, Redis, and SecondMe credentials.
3. `npx prisma migrate dev --name init` to initialize the database schema.
4. `npm run dev` and `npm run worker` in a separate terminal.

> The worker uses the `REDIS_URL` and `SECONDME_SKILLS_ENDPOINT` for polling; currently the skill call is mocked when the endpoint is not provided.

## Notes
- OAuth tokens/ClientSecret are only used server-side in `api/auth/[callback].ts`.
- `worker/internalDiscussionProcessor.ts` enqueues cross-era jobs once all era summaries are present.
- Front-end pages show posts grouped by era and display summary cards.
