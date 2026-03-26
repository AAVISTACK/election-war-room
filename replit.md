# Election War Room

## Overview

AI-powered Political War Room Dashboard for Indian regional parties. Full-stack monorepo with futuristic dark command center UI, real backend APIs, PostgreSQL database, CSV upload system, and AI analytics.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + TailwindCSS v4, Recharts, Framer Motion
- **API framework**: Express 5 (pino structured logging)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild

## Structure

```text
election-war-room/
├── artifacts/
│   ├── api-server/         # Express API server (port 8080, path /api)
│   └── election-dashboard/ # React + Vite frontend (previewPath /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
```

## API Endpoints

All endpoints mounted at `/api`:

- `GET /api/healthz` — Health check
- `GET /api/dashboard/summary` — KPI summary for main dashboard
- `GET /api/constituencies` — List constituencies (filter: state, year, search)
- `GET /api/constituencies/:id` — Constituency detail + candidates
- `GET /api/candidates` — List candidates (filter: party, constituencyId, year, search)
- `GET /api/candidates/:id` — Candidate detail + historical performance
- `POST /api/upload/csv` — Upload CSV file (multipart), returns column preview
- `POST /api/upload/map-and-import` — Map columns and import data to DB
- `GET /api/analytics/win-probability` — AI win probability rankings
- `GET /api/analytics/constituency-strength` — Constituency strength categorization
- `GET /api/analytics/party-trends` — Party performance trends over years
- `GET /api/analytics/ai-insights` — AI-generated strategic insights
- `GET /api/sentiment` — Sentiment analysis time series
- `POST /api/sentiment/log` — Log a new sentiment data point

## Database Schema

- `constituencies` — Constituency data with turnout, votes, winning party, strength score
- `candidates` — Candidate data with votes, vote share, winner flag
- `party_history` — Party performance aggregates by year/state
- `sentiment_log` — Sentiment analysis logs per constituency
- `booth_data` — Booth-level polling data
- `upload_staging` — CSV upload staging for column mapping workflow

## Dashboard Pages

- `/` — Command Center (KPI cards + charts + AI insights teaser)
- `/constituencies` — All constituencies with filters and strength scoring
- `/constituencies/:id` — Constituency detail with candidate breakdown
- `/candidates` — All candidates with win probability scoring
- `/candidates/:id` — Candidate profile with historical performance chart
- `/analytics` — AI Analytics (win probability, strength map, party trends, insights)
- `/sentiment` — Sentiment analysis with time series charts
- `/upload` — CSV upload with column mapping (drag & drop)

## Codegen

Run after modifying `lib/api-spec/openapi.yaml`:
```bash
pnpm --filter @workspace/api-spec run codegen
```

## DB Migrations

```bash
pnpm --filter @workspace/db run push
```
