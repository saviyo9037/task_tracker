# TaskFlow Agent Charter

## Shared rules
1. Read this file and the relevant `docs/` files before work.
2. Treat `docs/06-API.md`, `docs/05-DATABASE.md`, and `docs/07-VALIDATION.md` as contracts.
3. Do not expose secrets, invent endpoints, or add major dependencies without Manager approval.
4. Keep `docs/13-TASKS.md` and `PROJECT_STATUS.md` accurate; statuses require evidence.
5. Avoid conflicting edits. Report contract changes to Manager before implementing them.
6. Never claim tests passed without running them. Preserve existing user files.
7. Logical role files describe responsibilities; they do not create autonomous agents.

## Delivery controls
- Scope is the two-working-day MVP: authentication, owned task CRUD, search/filter/sort/pagination, status summary, responsive UI, critical tests, and submission docs.
- Use the smallest solution that satisfies a requirement. Defer analytics, collaboration, notifications, and role administration.
- Every handoff includes changed files, acceptance evidence, risks, and next dependency.

## Role ownership
Manager coordinates and verifies; Architect owns contracts and boundaries; Backend owns API/security/data; Frontend owns React UX/integration; Designer owns visual/accessibility specifications; QA owns tests and evidence; Reviewer owns final quality and requirement verification.
