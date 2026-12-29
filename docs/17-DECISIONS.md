# 17 — Architecture Decision Records

Each decision is **Accepted** unless noted.

## ADR-01 MERN
**Context:** assessment asks for MERN. **Decision:** React/Express/Node/MongoDB. **Alternatives:** SQL stack. **Consequences:** fast JavaScript delivery; document modeling needs ownership discipline.
## ADR-02 JavaScript
**Context:** one-working-day deadline. **Decision:** ES6+ JavaScript. **Alternatives:** TypeScript. **Consequences:** less setup, less compile-time safety; strict validation/docs compensate.
## ADR-03 Vite/Tailwind
**Context:** fast responsive UI. **Decision:** Vite and Tailwind. **Alternatives:** CRA/CSS modules. **Consequences:** fast build and consistent tokens; avoid utility sprawl.
## ADR-04 JWT cookie
**Context:** stateless auth. **Decision:** short-lived signed JWT in HttpOnly cookie. **Alternatives:** localStorage/session server. **Consequences:** reduced XSS token theft; cookie/CSRF configuration required.
## ADR-05 Zod + RHF
**Context:** consistent forms/API boundaries. **Decision:** Zod with RHF frontend and backend schemas. **Alternatives:** ad hoc checks/Yup. **Consequences:** clear rules; avoid duplicate divergent schemas.
## ADR-06 TanStack Query
**Context:** server state and invalidation. **Decision:** Query; Context only for auth UI. **Alternatives:** Redux. **Consequences:** less boilerplate, no global state overreach.
## ADR-07 Indexes
**Context:** owned due-date queries. **Decision:** unique email and userId/dueDate index. **Alternatives:** indexes on every filter. **Consequences:** predictable MVP performance without write overhead.
## ADR-08 Pagination
**Context:** bounded responses. **Decision:** server-side page/limit max 50. **Alternatives:** load all. **Consequences:** scalable requests; page drift is acceptable MVP tradeoff.
## ADR-09 Aggregation
**Context:** status summary. **Decision:** MongoDB `$match` ownership then `$group`. **Alternatives:** client counting. **Consequences:** authoritative efficient summary.
## ADR-10 Date-only
**Context:** due date is calendar concept. **Decision:** `YYYY-MM-DD` string. **Alternatives:** timestamp. **Consequences:** no timezone shift; no time-of-day reminders.
## ADR-11 Testing
**Context:** assessment confidence under a one-day deadline. **Decision:** critical API integration + component tests + manual responsive/accessibility checks. **Alternatives:** unit-only/manual-only. **Consequences:** critical-path confidence; defer exhaustive coverage.
