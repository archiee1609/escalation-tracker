# Architecture — Escalation Tracker

## System context

```
┌────────────┐     HTTPS      ┌──────────────────────────────────┐
│  Staff      │ ─────────────▶│         Vercel (Frontend)         │
│  (10 users, │                │  React + Vite + TypeScript SPA    │
│  browser)   │◀───────────────│  - Login / session UI             │
└────────────┘   WSS (realtime)│  - Case dashboard (Module 2)      │
                    ▲          └───────────────┬───────────────────┘
                    │                          │
                    │                          │ REST + Realtime channel
                    │                          ▼
                    │          ┌──────────────────────────────────┐
                    └──────────│           Supabase                │
                               │  - Postgres (schema in /database) │
                               │  - Auth (email + password, JWT)   │
                               │  - Row-Level Security              │
                               │  - Realtime (logical replication)  │
                               └──────────────────────────────────┘
```

Module 2 will insert a thin Node/Express API between the frontend and
Supabase for server-side business rules and CSV import/export; Module 1's
login flow talks to Supabase directly because auth has no business logic to
intercept — inserting a proxy there would only add latency and an extra
attack surface for zero benefit.

## Why this stack (recap of trade-offs)

| Decision | Alternative considered | Why this one |
|---|---|---|
| Supabase Auth over custom JWT service | Roll our own bcrypt + JWT issuer | Reduces attack surface — password hashing, token rotation, and rate limiting are Supabase's job, battle-tested, not ours to get subtly wrong |
| Postgres (Supabase) over Excel/SharePoint | Keep the Excel file, edit via Graph API | Excel has no row-level locking model suited to 10 concurrent editors; a relational DB with RLS does |
| Supabase Realtime over polling | Poll every N seconds | Logical replication push means sub-second updates with no wasted requests when nothing has changed |
| RLS in Postgres over API-layer-only checks | Trust the API server to gate access | Defense in depth — a bug in the frontend or a future API endpoint still can't bypass row-level rules |
| Client-side password never sent to any third party (no OneDrive/M365 credential capture) | "Sign in with Microsoft" via Entra ID | Not available — no Azure/Entra admin access on this account; revisit if that changes |

## Module roadmap

- **Module 1 (this delivery):** DB schema, RLS policies, Supabase Auth
  integration, login page, session persistence, route guard, tests.
- **Module 2:** Case dashboard (list/search/filter), Add/Edit forms mapped
  to `escalations`, CSV import script for the existing 125 rows, realtime
  subscription wiring so edits appear live for all 10 staff.
- **Module 3:** Admin Staff Management screen (add/deactivate staff without
  touching the Supabase dashboard), audit log viewer, summary/reporting
  views (mirroring the "Summary" tab in the original HTML tracker).
- **Module 4:** Deployment — Vercel project + environment variables,
  Supabase production project hardening (leaked-password protection, email
  confirmation policy), backup schedule, and a short ops runbook.

## Data model

See `database/001_schema.sql` for the authoritative schema. Summary:

- `staff` — one row per team member, 1:1 with Supabase's `auth.users`.
- `escalations` — the case records, normalized from the source CSV; the
  `closure_time_days` field is a generated column so it can never be wrong
  or blank due to manual entry.
- `audit_log` — trigger-populated, read-only to clients, giving a full
  change history per case without any risk of the app "forgetting" to log
  something.

## Security summary

- No third-party (Microsoft/OneDrive) credentials are ever requested or
  transmitted by this application.
- Passwords are hashed by Supabase Auth (bcrypt); this app never sees or
  stores a plaintext password beyond the single in-memory form field
  during submission.
- Every table has Row-Level Security enabled; the browser's anon key alone
  grants no access without a valid, matching session.
- Session tokens are short-lived JWTs with automatic refresh, managed by
  `supabase-js` — see `src/lib/supabaseClient.ts`.
