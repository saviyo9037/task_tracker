# 14 — Testing Strategy

Use Vitest/RTL for units and components, Supertest + MongoDB Memory Server for API/database integration, and a short Postman/manual responsive/accessibility pass. Every test records evidence; no “passed” claims without execution.

| ID | Scenario | Preconditions | Steps | Expected | Pri | Status |
|---|---|---|---|---|---:|---|
| TC01 | successful registration | clean DB | valid form | 201, cookie, safe user | H | TODO |
| TC02 | duplicate registration | user exists | same email | 409 generic field error | H | TODO |
| TC03 | invalid login | account exists | wrong password | 401, no detail | H | TODO |
| TC04 | expired JWT | expired cookie | call tasks | 401, session cleared | H | TODO |
| TC05 | unauthorized access | no cookie | call task endpoint | 401 | H | TODO |
| TC06 | cross-user access | two users/tasks | user B uses A id | 404, no data | H | TODO |
| TC07 | task CRUD | authenticated | create/read/update/delete | correct persistence/204 | H | TODO |
| TC08 | invalid task data | authenticated | bad enum/date/blank | 400 fields | H | TODO |
| TC09 | search/filters | varied tasks | query combinations | only matching owned tasks | H | TODO |
| TC10 | sort/pagination | ≥3 tasks | sort/page/limit | deterministic pages | H | TODO |
| TC11 | aggregation | varied statuses | summary | correct counts/total | H | TODO |
| TC12 | empty results | no match | search | empty array/meta, no error | M | TODO |
| TC13 | network failure | mock rejection | load dashboard | retryable error UI | M | TODO |
| TC14 | mobile layout | viewport narrow | navigate dashboard/forms | no overflow, targets usable | M | TODO |

Also test validation layers, rate limits, cookie flags, headers, keyboard dialogs, focus, contrast, regression of auth/query after mutations, and production build smoke behavior.
