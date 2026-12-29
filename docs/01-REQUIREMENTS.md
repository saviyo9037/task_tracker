# 01 — Requirements

## Traceable requirements

| ID | Requirement | Source | Acceptance evidence |
|---|---|---|---|
| BR-01 | Personal task management for authenticated users | Company | User can CRUD only owned tasks |
| BE-01 | Express/Node API with register/login/JWT/password hashing | Company | Auth integration tests pass |
| BE-02 | Validated task CRUD and clear errors | Company | API contract and negative tests |
| DB-01 | Users and Tasks in MongoDB; useful index | Company | Schema/index test |
| Q-01 | Search title, status/priority filters, due-date sort, pagination | Company | Query tests |
| Q-02 | Status-count aggregation endpoint | Company | Summary test |
| FE-01 | React login, registration, dashboard, CRUD forms | Company | Component/manual checks |
| FE-02 | Loading/error/mobile-responsive states | Company | RTL and viewport checklist |
| SUB-01 | Public repo, commits, README, env example, API/decisions/limitations | Company | Submission audit |
| NFR-01 | Secure, accessible, maintainable, usable MVP within 1 working day | Recommendation | Security/QA review |

## Mandatory company requirements
All IDs BR-01 through SUB-01 are mandatory. Technical recommendations below support them but may be simplified only with Manager approval.

## Technical recommendations
Use HTTP-only JWT cookies, Zod at API boundaries, Mongoose validation, feature-based React folders, TanStack Query for server state, Helmet/rate limiting, and automated API/component tests. These are recommendations, not additional product features.

## Constraints and assumptions
One working day; JavaScript rather than TypeScript; one user role; date-only due dates; no collaboration; MongoDB Atlas or local MongoDB; same-origin preferred; no secrets in Git.

## Acceptance criteria
Registration/login works; unauthenticated APIs reject access; one user cannot read/change another’s task; all task fields and query features work; summary counts agree with tasks; UI handles loading/errors/empty/mobile; tests and setup documentation are reproducible.

## Out of scope
Teams, sharing, comments, attachments, reminders, recurring tasks, OAuth, admin roles, real-time sync, offline mode, audit UI, and advanced analytics.
