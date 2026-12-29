# TaskFlow

TaskFlow is a planned MERN task-management application for a technical assessment. Authenticated users will manage only their own tasks from a responsive dashboard.

## Planned MVP
Registration/login/logout, secure task CRUD, title search, status/priority filters, due-date sorting, pagination, status summary aggregation, responsive states, tests, and deployment documentation.

## Stack
React + Vite + JavaScript, Tailwind CSS, Axios, React Hook Form/Zod, TanStack Query, Express/Node LTS, MongoDB/Mongoose, JWT in HTTP-only cookies, Helmet, rate limiting, and automated tests. See [technology decisions](docs/03-TECH_STACK.md) and [ADRs](docs/17-DECISIONS.md).

## Documentation
[Requirements](docs/01-REQUIREMENTS.md) · [PRD](docs/02-PRD.md) · [Architecture](docs/04-ARCHITECTURE.md) · [Database](docs/05-DATABASE.md) · [API](docs/06-API.md) · [Security](docs/08-SECURITY.md) · [Tasks](docs/13-TASKS.md) · [Testing](docs/14-TESTING.md)

## Status
Planning is complete; no application source code, dependencies, or deployment have been created. Planned setup steps are in [deployment](docs/15-DEPLOYMENT.md).

## Expected structure
`client/` (Vite React app), `server/` (Express MVC app), `docs/`, `agents/`, root configuration, and `.env.example`. This structure is planned, not implemented.

## Submission checklist
Public repository; meaningful commits; README/setup/API docs; `.env.example`; sample data only; no secrets; tests and known limitations documented.
