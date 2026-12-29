# 13 — Development Backlog

Status values: TODO, IN_PROGRESS, BLOCKED, IN_REVIEW, COMPLETED. Only planning task T01 is completed because its files were verified.

| ID/phase | Task / agent | Pri | Depends | Est. | Files | Acceptance / tests | Status |
|---|---|---:|---|---:|---|---|---|
| T01 P1 | Documentation/audit / Manager | H | — | 30m | docs, agents, README | all required docs and audit pass | COMPLETED |
| T02 P2 | Initialize client/server configs / Manager+Architect | H | T01 | 30m | package manifests, env example | pinned compatible deps; no secrets | COMPLETED |
| T03 P3 | Mongo connection/models/indexes / Backend | H | T02 | 30m | models/config | schema and index smoke test | IN_REVIEW |
| T04 P4 | Auth routes, hashing, cookie middleware / Backend | H | T03 | 60m | auth modules | auth flow and critical negative tests | IN_REVIEW |
| T05 P5 | Task CRUD/query/summary / Backend | H | T04 | 75m | task modules | ownership, filters, pagination, summary | IN_REVIEW |
| T06 P6 | React shell/design tokens/routes / Frontend+Designer | H | T02 | 45m | client UI | responsive shell and route states | COMPLETED |
| T07 P7 | Auth forms/session flow / Frontend | H | T04,T06 | 45m | auth features | accessible validation and redirects | IN_REVIEW |
| T08 P8 | Dashboard/forms/dialogs / Frontend+Designer | H | T05,T06 | 90m | task features | CRUD, filters, states, mobile | IN_REVIEW |
| T09 P9 | Query client/API integration / Frontend+Backend | H | T07,T08 | 30m | API/query modules | invalidation and 401 handling | TODO |
| T10 P10 | Critical automated/manual tests / QA | H | T04,T05,T07,T08 | 60m | tests, collection | critical matrix scenarios pass | IN_PROGRESS |
| T11 P11 | Security/accessibility review / Reviewer+QA | H | T09,T10 | 30m | review notes | no critical findings | TODO |
| T12 P12 | Final docs, setup, commits, submission / Manager | H | T11 | 30m | README/docs | reproducible checklist | TODO |

Parallel safely: T03 can start after T02; T06 can start after T02; T10 test planning can start after T01; Designer can support T06/T08. T04 precedes T05; T07/T08 converge at T09.

## One-working-day plan
Run four parallel workstreams immediately after T02: Backend (T03–T05), frontend/design (T06–T08), QA test preparation, and Manager integration. Morning: T02–T04 and T06. Midday: T05, T07, and the dashboard skeleton. Afternoon: T08–T10, then T11–T12 and smoke fixes. Reserve 30 minutes for integration risk. Defer optional polish, deployment, and non-critical tests if the critical path slips.
