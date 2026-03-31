# Workspace

## Overview

pnpm workspace monorepo using TypeScript. ClaimFlow – AI Insurance Claims Management Dashboard.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── claimflow/          # React + Vite frontend (main app)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/seed-claims.ts  # Seeds sample insurance claims
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## ClaimFlow Features

### Authentication / Role Selection
- Fullscreen landing screen with two role cards: **Customer Portal** and **Operations Dashboard**
- Customer: tracking + submit claim pages
- Operations: full dashboard + all pages
- Role stored in React state (no real auth)

### Operations Dashboard (`/dashboard`)
- KPI cards: Total Claims, Pending, Avg Processing Days, AI Accuracy, Delayed Claims (with tooltips)
- "What Needs Attention" panel — top 3 urgent/delayed claims sorted by priority + age
- "Operational Alerts / AI Bottleneck Insights" — delayed claims (>14 days) with bottleneck info + reassign recommendations
- **Department SLA & Bottleneck Analysis panel** — animated horizontal bar chart per dept, avg days vs. SLA target, color-coded by on-track/at-risk/breached status
- Team Workload panel — derived `assignedTo` per agent, with load bars and "High load" badges
- Live Activity feed with timestamped action log
- Claim volume trend charts (Recharts AreaChart)
- Full claims table: Claim ID, Claimant, Status, Priority, **Assigned To**, Amount, Age, AI Insight, Action
  - Sortable columns (Amount, Age)
  - Working filters: Status, Department, Priority with active chip display + Reset
  - "Read More" expands AI full analysis inline per row
  - Click any row → AI Insight Panel slides in from right

### AI Insight Panel (Claim Transparency & Intelligence System)
Full slide-in panel with all 10 intelligence features:
1. **Claim Identity** — number, claimant, department, status + priority badges
2. **Processing Confidence Score** — animated SVG ring with %, green/amber/red by confidence level
3. **AI Recommendation** — full recommendation + summary from AI model
4. **SLA Tracking** — animated bar: elapsed vs. target days, on-track/at-risk/breached badge, elapsed/target/remaining grid
5. **Predictive ETA** — days to close + estimated date, color-coded urgency
6. **Escalation Suggestion** — orange alert card if SLA is >80% consumed, with escalation CTA button
7. **Delay Analysis** — root cause / impact / suggested fix (shown when claim is delayed)
8. **Responsibility Tracking** — assigned adjuster with avatar, workload bar, active claim count + capacity label
9. **Claim Journey Timeline** — step-by-step with completed/current/pending states, handles-by info
10. **Claim Details** — department, amount, submitted date, last updated

### Claim Tracking (`/tracking`) — Enhanced Customer View
- Pre-fills claim number from store if just submitted
- Search by claim number
- Animated progress bar + SLA status indicator
- **4 intelligence cards** below progress: Your Adjuster (avatar + name), Estimated ETA, AI Confidence (% + label), Delay Reason (or processing status)
- Full step-by-step journey timeline with "Handled by" on active step

### Submit Claim (`/submit`)
- React Hook Form with Zod validation
- Posts to API which auto-generates AI recommendation based on department
- **Success card**: shows claim reference number, one-click copy, "Track Your Claim" button
- Stores submitted claim number in global store for Tracking pre-fill

### Theme
- Dark/Light toggle in header (default: follows system preference)
- Dark: charcoal/graphite (#0a0a0f style)
- Light: soft off-white (#f5f8fc style)

## API Endpoints

All prefixed with `/api`:
- `GET /healthz` — health check
- `GET /claims` — list claims (filters: status, department, priority, sortBy, sortOrder)
- `POST /claims` — create a claim
- `GET /claims/:id` — get claim by ID or claim number
- `GET /claims/stats` — aggregate statistics
- `GET /claims/activity` — recent activity feed
- `GET /claims/bottleneck` — department-level SLA analysis (avgDays, slaTarget, slaUsedPct, status per dept)

### Claim Response Fields (derived, not in DB)
- `assignedTo` — deterministic agent name by department + claim ID
- `slaTargetDays` — SLA target: Auto=10d, Health=14d, Property=21d, Life=7d, Liability=30d
- `slaStatus` — `on-track` | `at-risk` | `breached` (based on daysOpen/slaTarget ratio)
- `predictedEtaDays` — AI-derived days to close (adjusted by status + SLA remaining)
- `delayInsight` — `{ rootCause, impact, suggestedFix }` (dept + status specific text)
- `escalationSuggested` — true if daysOpen > 80% of slaTarget and not terminal
- `escalationReason` — descriptive escalation rationale string

## Database Schema

- `claims` table — all claim fields including AI-generated fields
- `activity` table — action log for the live activity feed

## Scripts

- `pnpm --filter @workspace/scripts run seed-claims` — seed 12 sample claims + 10 activity items

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build`
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly`

## Codegen

Run codegen after OpenAPI spec changes: `pnpm --filter @workspace/api-spec run codegen`
