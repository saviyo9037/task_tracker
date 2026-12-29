# 14 — Testing Strategy

Use Vitest/RTL for units and components, Supertest + MongoDB Memory Server for API/database integration, and a short Postman/manual responsive/accessibility pass. Every test records evidence; no “passed” claims without execution.

| ID | Scenario | Preconditions | Steps | Expected | Pri | Status |
|---|---|---|---|---|---:|---|
| TC01 | successful registration | clean DB | valid form | 201, cookie, safe user | H | TODO |
| TC02 | duplicate registration | user exists | same email | 409 generic field error | H | Passed with mocked user lookup |
| TC03 | invalid login | account exists | wrong password | 401, no detail | H | TODO |
| TC04 | expired JWT | expired cookie | call tasks | 401, session cleared | H | TODO |
| TC05 | unauthorized access | no cookie | call task endpoint | 401 | H | TODO |
| TC06 | cross-user access | two users/tasks | user B uses A id | 404, no data | H | Manual pass per user, list isolation and direct access |
| TC07 | task CRUD | authenticated | create/read/update/delete | correct persistence/204 | H | Manual pass per user for dashboard CRUD, exact delete status pending |
| TC08 | invalid task data | authenticated | bad enum/date/blank | 400 fields | H | Passed via Supertest for POST and PUT using isolated test session |
| TC09 | search/filters | varied tasks | query combinations | only matching owned tasks | H | Manual pass per user for dashboard search and filters |
| TC10 | sort/pagination | >10 tasks | sort/page/limit | deterministic pages | H | Manual pass per user for latest-first sorting and stable Next/Previous with no repeats |
| TC11 | aggregation | two accounts | A adds one Pending task, refresh both | A total and Pending +1, B unchanged | H | Manual pass per user, other statuses pending |
| TC12 | empty results | no match | search then clear | empty state followed by restored list | M | Manual UI pass per user. API metadata pending |
| TC13 | network failure | dashboard open | search offline, reconnect and retry | tasks return without signing in again | M | Manual pass per user |
| TC14 | mobile layout | viewport narrow | navigate dashboard/forms | no overflow, targets usable | M | TODO |

Also test validation layers, rate limits, cookie flags, headers, keyboard dialogs, focus, contrast, regression of auth/query after mutations, and production build smoke behavior.
