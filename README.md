# Polymarket India (No-Money MVP)

Social prediction game for India-focused markets (no real money).

## Stack

- Web: Next.js (App Router) + Tailwind
- Auth: NextAuth (Google OAuth)
- DB: Neon Postgres
- ORM: Prisma
- API: Node.js + Express (+ Socket.io stub)
- Cache/Realtime (later): Redis (Upstash)

## Setup

1. Install deps:

```bash
bun install
```

2. Configure env:

- `/.env` from `/.env.example` (used by Prisma CLI)
- `apps/web/.env.local` from `apps/web/.env.example`
- `apps/api/.env` from `apps/api/.env.example`

3. Create DB tables (requires `DATABASE_URL`):

```bash
bun run db:generate
bun run db:push
```

4. Run dev servers (two terminals):

```bash
bun run dev:web
```

```bash
bun run dev:api
```

## Notes

- For Vercel/serverless, prefer Neon's pooled connection string for `DATABASE_URL`.
- Phone OTP is intentionally deferred.
