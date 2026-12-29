# 14 — Testing Strategy

## Automated test strategy

The current project uses Node.js's built-in test runner and Supertest. Tests cover request validation, authentication responses/cookies, auth expiry, owner-scoped task operations, query construction, aggregation output, empty results, rate limits, and safe JSON errors. Mongoose calls are mocked in route/controller tests. These tests do not verify a live MongoDB connection, persisted index creation, browser rendering, or responsive behavior. No React Testing Library, Vitest, or MongoDB Memory Server dependency is installed; adding them is optional follow-up work if the assessment allows it.

Run `npm test`, `npm run lint`, and `npm run build` from the repository root. A task is passed only when the stated test has actually run. Manual checks noted below are based on the user's earlier in-app confirmations; they are not automated evidence.

## Test case matrix

| Test ID | Scenario | Preconditions | Steps | Expected Result | Priority | Status |
|---|---|---|---|---|---:|---|
| TC01 | Successful registration | Test user lookup returns absent | Submit valid registration | 201, bcrypt hash stored through model call, HttpOnly/Lax cookie, safe user fields | H | Passed: mocked persistence route test |
| TC02 | Duplicate registration | Test user lookup returns existing | Register same email | 409 with generic duplicate-email code | H | Passed: mocked lookup |
| TC03 | Invalid login | No matching valid password | Submit invalid credentials | 401 with generic message | H | Passed: mocked lookup |
| TC04 | Expired JWT | Expired signed token | Request task list | 401 unauthenticated | H | Passed: Supertest; browser redirect is covered by manual session flow |
| TC05 | Unauthorized access | No cookie | Request protected task and session routes | 401 | H | Passed: Supertest |
| TC06 | Cross-user task access | Two user IDs | User B requests task A | 404 and query includes only B's server-derived ID | H | Passed: mocked ownership query; user manually confirmed account isolation earlier |
| TC07 | Task CRUD | Valid session | Create, read, update, delete | 201/200/200/204 and every query is owner-scoped | H | Passed: mocked route/controller test; user manually confirmed dashboard CRUD; live persistence remains unverified here |
| TC08 | Invalid task data | Valid session | Send blank title, invalid enum/date, oversized fields and unknown owner ID | 400 field errors; no invalid write | H | Passed: Supertest for create/update validation |
| TC09 | Search and combined filters | Valid session | Combine search, status, and priority | Query is constrained by user and all supplied filters | H | Passed: mocked query-composition test; user manually confirmed dashboard search/filter |
| TC10 | Sort and pagination | Valid session, multiple tasks | Request page 2 with descending due date | Deterministic sort, skip/limit, correct metadata | H | Passed: mocked query test; user manually confirmed page navigation and latest-first behavior earlier |
| TC11 | Status aggregation | Valid session | Request summary with a priority filter | Owner and filter in pipeline; all three statuses returned with zero fill | H | Passed: mocked pipeline/response test; user previously confirmed account summary isolation |
| TC12 | Empty results | Valid session, no match | Search for absent title | Empty list and metadata with total 0 | M | Passed: mocked API route; user manually confirmed UI empty state earlier |
| TC13 | Network failure | Dashboard open | Lose network, reconnect and retry | Error is shown; tasks recover without a new login | M | User previously confirmed retry recovery; not automated |
| TC14 | Mobile layout | Narrow viewport | Open dashboard, task form, and details modal | No horizontal overflow; controls usable; modal fits viewport | M | TODO: requires browser viewport check |
| TC15 | Login/logout | User with stored hash | Login, then logout | 200 plus cookie; logout 204 and expired cookie | H | Passed: mocked model route test with real bcrypt compare |
| TC16 | MongoDB schema and index | Disposable MongoDB available | Connect, inspect user/task indexes, create and read a task | Unique email and owner/date query index exist; task persists | H | TODO: no local MongoDB listener; not run against Atlas |
| TC17 | Invalid MongoDB ObjectId | Valid session | Read, update and delete using malformed ID | 400 with `fields.id`; no database operation | H | Passed: Supertest route test |

## Review checklist

- **Unit/API:** schemas, error format, cookie flags, route status, rate limits, search escaping, sorting, pagination and aggregation.
- **Database:** run against a disposable MongoDB database; check unique email, task indexes, persistence, and user isolation. Never point destructive test fixtures at production data.
- **Frontend/manual:** loading, failure, empty, retry, forms, add/edit/delete, inline status, search/filter, infinite loading, and task preview.
- **Authentication/security:** expired/missing cookie, duplicate email, invalid credentials, logout, cookie flags, CORS, request limit, and safe errors.
- **Accessibility/responsive:** keyboard order and modal focus trap, visible focus, labels, contrast, mobile viewport at 375px, and reduced-motion behavior.
- **Regression:** after create/update/delete/status update, task list and summary refresh; 401 clears client session and routes back to login.

## Current local verification

Latest verified commands: `npm test` (23 tests passed), `npm run lint` (client and server passed), and `npm run build` (Vite production build passed with the native table/CSS fallback). A local MongoDB listener was not available on `127.0.0.1:27017`, so TC16 and TC14's mobile viewport check remain open. The configured GitHub remote is public; no deployment or commit was made from this workspace because `.git` is read-only here.
