# 01 — Requirements

## Traceable requirements

| ID | Requirement | Source | Backlog tasks | Test evidence |
|---|---|---|---|---|
| BR-01 | Personal task management for authenticated users | Company | T04–T10 | TC04–TC13 |
| BE-01 | Express/Node API with registration/login/JWT/password hashing | Company | T04, T07, T10 | TC01–TC05, TC15 |
| BE-02 | Validated task CRUD and clear errors | Company | T05, T08, T10 | TC07–TC08, TC17 |
| DB-01 | Users and Tasks in MongoDB; useful index | Company | T03 | TC16 (live database/index check pending) |
| Q-01 | Title search, status/priority filters, due-date sort, pagination | Company | T05, T08–T10 | TC09–TC10 |
| Q-02 | Status-count aggregation endpoint | Company | T05, T08, T10 | TC11 |
| FE-01 | React login, registration, dashboard, task forms | Company | T06–T08, T10 | TC01, TC07, TC15; manual UI pass |
| FE-02 | Loading/error/mobile-responsive states | Company | T06, T08, T10–T11 | TC12–TC14 (mobile viewport pending) |
| SUB-01 | Public repo, commits, README, env example, API/decisions/limitations | Company | T02, T12 | T12 submission checklist |
| NFR-01 | Secure, accessible, maintainable MVP within 2 working days | Recommendation | T01–T12 | TC01–TC17 and review checklist |

## Mandatory company requirements
All IDs BR-01 through SUB-01 are mandatory. Technical recommendations below support them but may be simplified only with Manager approval.

## Technical recommendations
Use HTTP-only JWT cookies, Zod at API boundaries, Mongoose validation, feature-based React folders, TanStack Query for server state, Helmet/rate limiting, and automated API/component tests. These are recommendations, not additional product features.

## Constraints and assumptions
Two working days; JavaScript rather than TypeScript; one user role; date-only due dates; no collaboration; MongoDB Atlas or local MongoDB; same-origin preferred; no secrets in Git.

## Acceptance criteria
Registration/login works; unauthenticated APIs reject access; one user cannot read/change another’s task; all task fields and query features work; summary counts agree with tasks; UI handles loading/errors/empty/mobile; tests and setup documentation are reproducible.

## Out of scope
Teams, sharing, comments, attachments, reminders, recurring tasks, OAuth, admin roles, real-time sync, offline mode, audit UI, and advanced analytics.
