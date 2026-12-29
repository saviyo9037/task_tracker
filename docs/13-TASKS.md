# 13 — Development Backlog

Allowed statuses: `TODO`, `IN_PROGRESS`, `BLOCKED`, `IN_REVIEW`, `COMPLETED`. Implementation is complete only after its acceptance evidence is recorded. Estimates cover the two-day plan; actual remaining work is represented by status and explicit blockers.

| ID / phase | Task and agent | Description | Priority | Dependencies | Estimate | Related docs | Expected files | Acceptance criteria | Test requirements | Status |
|---|---|---|---:|---|---:|---|---|---|---|---|
| T01 / P1 | Documentation audit — Manager | Establish project contracts, roles, and traceability | H | — | 30m | 01–17 | docs, agents, README | Required docs exist and contracts agree | Link and requirement traceability audit | COMPLETED |
| T02 / P2 | Workspace setup — Manager + Architect | Set up client/server workspace manifests and env examples | H | T01 | 30m | 03, 15 | package manifests, env examples | Scripts work; examples contain placeholders only | Lint/build commands; tracked-secret check | COMPLETED |
| T03 / P3 | Mongo connection/models/indexes — Backend | Connect MongoDB and verify schema/index behavior | H | T02 | 30m | 05, 07 | server config, models | Connect to disposable DB; unique email and task owner/date index verified | TC16 plus model schema/index test | IN_REVIEW |
| T04 / P4 | Auth API — Backend | Registration, login/logout, JWT cookie and auth middleware | H | T03 | 60m | 06–08 | auth controller, routes, middleware, schemas | Hashes stay private; safe session responses and auth errors match contract | TC01–TC05, TC15 | IN_REVIEW |
| T05 / P5 | Task API — Backend | Owner-scoped CRUD, list queries and summary aggregation | H | T04 | 75m | 05–08 | task model, controller, routes | CRUD/query/summary contract matches; all accesses derive owner from JWT | TC06–TC12, TC17; live DB isolation | IN_REVIEW |
| T06 / P6 | Client shell and design — Frontend + Designer | Routes, responsive shell, tokens and shared controls | H | T02 | 45m | 09–11 | client shell, styles, routes, UI components | Production build succeeds; route and responsive states reviewed | Build and manual viewport check | IN_REVIEW |
| T07 / P7 | Auth UI — Frontend | Registration/login forms and session redirects | H | T04,T06 | 45m | 07, 08, 10 | auth page, context, API client | Validation feedback, redirect and logout behavior match contract | TC01–TC05, TC15; keyboard form check | IN_REVIEW |
| T08 / P8 | Dashboard UI — Frontend + Designer | Search, filters, forms, task preview, status control and responsive states | H | T05,T06 | 90m | 09–11 | task UI, components, styles | CRUD, loading/error/empty states and narrow viewport work | TC07–TC14; modal focus and status update | IN_REVIEW |
| T09 / P9 | Query/API integration — Frontend + Backend | Cache invalidation, retry and session-expiry coordination | H | T07,T08 | 30m | 04, 06, 10 | API/query/session modules | Lists and summaries refresh after mutation; 401 routes to sign-in | TC04, TC07, TC11, TC13; manual mutation regression | IN_REVIEW |
| T10 / P10 | Critical testing — QA | Run API cases and manual client checks; record gaps | H | T04,T05,T07,T08 | 60m | 14 | server tests, evidence in testing doc | Automated checks pass and manual gaps are explicit | `npm test`, lint/build, TC14 and TC16 | IN_REVIEW |
| T11 / P11 | Security/accessibility review — Reviewer + QA | Review ownership, cookies, errors, keyboard and responsive behavior | H | T09,T10 | 30m | 08, 09, 12, 14 | review notes, targeted fixes | No unresolved critical findings; remaining checks have owners | Security checklist, keyboard/modal/mobile pass | IN_REVIEW |
| T12 / P12 | Submission prep — Manager | Maintain setup, known limitations, Git history and submission checklist | H | T11 | 30m | README, 15, 16 | README, status, docs, Git history | Reproducible setup, public repository, no tracked secrets | Clean diff, remote visibility and submission checklist; local commit remains blocked by read-only `.git` | IN_REVIEW |

## Parallel work and two-day plan

After T02, Backend can run T03 while Designer/Frontend starts T06; QA can prepare tests against frozen contracts. Backend completes T04 before T05. Frontend proceeds with T07 and T08 as the corresponding API contracts settle. T09 integrates those streams. QA can author route tests while implementation proceeds, then T10–T12 close the critical path.

| Day | Planned focus | Estimated effort |
|---|---|---:|
| Day 1 | T01 planning; T02 setup; parallel T03/T06; T04 auth; T05 task API | About 4.5 hours focused work, with backend and UI work in parallel |
| Day 2 | T07/T08 UI integration; T09 cache/session checks; T10 test; T11 review; T12 submission | About 4.75 hours, plus contingency for integration fixes |

The task estimates total about 9.25 hours. The two-day window includes parallel work and a modest integration buffer. If the database or browser environment is unavailable, keep those checks open rather than claiming live integration or responsive verification.
