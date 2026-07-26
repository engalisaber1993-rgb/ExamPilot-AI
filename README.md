# ExamPilot AI

Production-ready SaaS platform for certification exam preparation, powered by AI.

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your DATABASE_URL and AUTH_SECRET

# Database setup
npm run db:push
npm run db:seed

# Development
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Demo credentials:** `alex.morgan@email.com` / `password123`

## Tech Stack

- **Framework:** Next.js 16, React 19, TypeScript 5
- **Database:** PostgreSQL + Prisma 7
- **Auth:** NextAuth v5 with RBAC
- **Styling:** Tailwind CSS 4, Radix UI
- **AI:** OpenAI, Gemini, Claude providers
- **Payments:** Stripe, Moyasar
- **Storage:** Local, S3, R2, Azure, GCS

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | E2E tests (Playwright) |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |

## Production Deployment

```bash
# Docker
docker compose -f deployment/docker/docker-compose.yml up -d

# Or build standalone
npm run build
npm run start
```

See [Deployment Guide](docs/production/DEPLOYMENT_CHECKLIST.md) for full checklist.

## Documentation

- [Architecture Guide](docs/ARCHITECTURE.md)
- [Production Readiness Report](docs/production/PRODUCTION_READINESS_REPORT.md)
- [Release Candidate 2 Report](docs/production/RELEASE_CANDIDATE_2_REPORT.md)
- [Deployment Checklist](docs/production/DEPLOYMENT_CHECKLIST.md)
- [Launch Checklist](docs/production/LAUNCH_CHECKLIST.md)
- [Post-Launch Monitoring](docs/production/POST_LAUNCH_MONITORING_CHECKLIST.md)

## Environment Variables

See [.env.example](.env.example) for all configuration options.

**Required in production:**
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — Min 32 characters
- `AUTH_ENFORCE=true` — Enable route protection
- `STORAGE_PROVIDER` — File storage backend
- `STRIPE_SECRET_KEY` or `MOYASAR_SECRET_KEY` — Payment gateway

## License

Private — All rights reserved.
