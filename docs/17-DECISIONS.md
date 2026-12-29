# 17 — Architecture Decision Records

| ID | Context | Decision | Alternatives considered | Consequences | Status |
|---|---|---|---|---|---|
| ADR-01 MERN | Assessment requires MERN; delivery window is two days | React, Express/Node, MongoDB/Mongoose | SQL stack, hosted BaaS | One JavaScript stack and straightforward owner-scoped documents; schema discipline stays in Zod/Mongoose | Accepted |
| ADR-02 JavaScript | Two-day scope and assessment specifies ES6+ | JavaScript ES modules | TypeScript | Less setup; compensate with shared validation, lint and explicit contracts | Accepted |
| ADR-03 Vite | Need quick client start/build | Vite + React plugin | CRA, custom bundler | Fast build and small setup; verify compatible Node LTS in clean CI | Accepted |
| ADR-04 Tailwind CSS | Need consistent responsive styling | Tailwind tokens with project CSS for layout | CSS modules, component framework | Small styling vocabulary; current install lacks Tailwind packages, so handwritten CSS is the active build fallback | Accepted; install verification open |
| ADR-05 JWT | API needs stateless authenticated requests | Signed JWT with subject and expiry | Server sessions, opaque database token | Minimal session storage; signing secret and expiry must be protected | Accepted |
| ADR-06 HTTP-only cookie | Browser must carry JWT without exposing it to page JavaScript | `HttpOnly`, `SameSite=Lax`, `Secure` in production | localStorage, Authorization token | Reduces token theft through XSS; cross-site deployment requires custom same-site domains or a reviewed `SameSite=None; Secure` + CSRF design | Accepted |
| ADR-07 Zod | Same input rules should drive UI and API | Shared Zod task/auth schemas; strict backend request objects | Yup, ad hoc validation | Consistent field rules and safe rejection of unknown keys; password confirmation remains frontend-only | Accepted |
| ADR-08 React Hook Form | Forms need field errors without broad rerenders | RHF with `@hookform/resolvers/zod` | Controlled state for every field | Less form boilerplate and direct schema feedback; server still revalidates | Accepted |
| ADR-09 TanStack Query | Lists and summaries need independent caching and refresh | Query for remote data; Context only for current user/session | Redux global store, manual fetch state | Mutation invalidation stays local to affected data; avoid duplicated client cache | Accepted |
| ADR-10 MongoDB indexes | User task reads sort by due date and email must be unique | Unique email index and `{ userId: 1, dueDate: 1 }` task index | Index each filter, no indexes | Supports uniqueness and main owner/date query without excess write cost; verify live index creation | Accepted |
| ADR-11 Server pagination | Task lists should not load an unbounded collection | API uses page/limit up to 50; client appends pages on scroll | Load all, cursor pagination | Bounded response size; page drift is acceptable for this MVP | Accepted |
| ADR-12 MongoDB aggregation | Summary must reflect persisted owned tasks | `$match` owner and filters, then `$group` by status | Client counts or extra summary collection | Counts stay authoritative with one aggregation; query cannot span users | Accepted |
| ADR-13 Date-only storage | Due date describes a calendar day, not an instant | Store `YYYY-MM-DD` string and validate calendar date | UTC timestamp | Avoid timezone shifts; no time-of-day or reminder feature | Accepted |
| ADR-14 Testing strategy | Need meaningful confidence within two days | Node test runner + Supertest for API; manual browser and live DB checks | Separate API runner plus RTL/Memory Server suite | No extra test stack; route/model calls are mocked, so live Mongo and viewport checks remain required | Accepted; manual checks open |
| ADR-15 Dark lime visual theme | User selected a charcoal, white and lime reference after initial light-theme planning | Opaque charcoal surfaces, white text, lime primary accent, minimal blur | Earlier indigo/light proposal, full glassmorphism | Matches latest design direction and keeps task table readable | Accepted |

## Dependency and implementation note

The lockfile records requested package versions. At the current workspace install, the TanStack Table and Tailwind packages declared in `client/package.json` are missing; the Vite configuration builds with semantic native table/CSS fallbacks. Reconcile dependencies with `npm.cmd install` on a network-enabled development machine and re-run build and viewport review before treating those integrations as complete.
