# 12 — Coding Standards

## JavaScript and naming

- Use ES modules and `async`/`await`; avoid unhandled promises and nested callback chains.
- Use `const` by default and `let` only for reassignment. Keep functions small and name them for behavior.
- React components use PascalCase (`TaskDialogs.jsx`); hooks and utilities use camelCase (`useTasks.js`, `taskApi.js`); directories use lowercase feature names (`features/tasks`). Constants use descriptive uppercase only for shared immutable enums.
- Keep related files together. Prefer named exports for utilities and services; use a default export for a page or primary component when that matches its existing folder convention.
- Prettier is the formatting source: single quotes, semicolons, trailing commas. Run `npm.cmd run lint`; do not hide linter errors with broad ignores.

## Frontend boundaries

- Organize by feature; `components/` is for UI used by more than one feature. Avoid a generic component framework for one use.
- Components render and handle local interactions. Put API calls in feature API modules, server data in TanStack Query, and current-user session in AuthContext.
- Use React Hook Form with the shared Zod form schema. Do not duplicate API validation in UI event handlers.
- Use semantic elements, visible labels, accessible names, visible focus, announced errors, and keyboard-operable dialogs. Do not add raw HTML injection.

## Backend boundaries

- Routes declare URL/method and middleware order. Controllers parse HTTP input, call Mongoose, and shape responses. Add a service only for reusable or multi-step business logic.
- Strict Zod schemas validate request bodies and query strings before database calls. Mongoose enforces stored field invariants.
- Every task lookup, update, aggregation and delete includes `userId` from the verified session. Never accept a client owner ID.
- Use `async`/`await` and pass errors to centralized Express handling. Return the documented JSON error shape; never return stack traces, passwords, hashes or secrets.

## Configuration and dependencies

- API secrets stay in the root `.env` or a host secret store. Client `VITE_` settings are public and may contain only values such as the API base URL.
- Add a dependency only when it satisfies a requirement better than an existing package. Check compatibility, update the root lockfile, document its purpose, and request Manager review for a major addition.
- Keep one validator (Zod), one HTTP client (Axios), and one server-state cache (TanStack Query). Do not add abstractions for hypothetical reuse.

## Review and Definition of Done

- Read `AGENTS.md` and the relevant API/database/validation contracts first.
- Check task ownership and malformed input, loading/error/empty states, mobile layout, accessible labels/focus, and relevant security controls.
- Run the tests and lint/build commands that apply; report exact commands and results. Never claim a check that was not run.
- Update `docs/13-TASKS.md` and `PROJECT_STATUS.md` only with evidence. Update API/DB/validation docs before implementing any contract change.
- Do not include `.env`, credentials, personal data or generated build output in a commit.
- Definition of Done: acceptance criteria pass, tests/checks are recorded, contract docs match code, no known critical defect remains, and reviewer handoff names files, evidence, risks and next dependency.
