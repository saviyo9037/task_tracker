# TaskFlow

TaskFlow is a MERN task-management application for a technical assessment. Authenticated users manage their own tasks from a responsive dashboard. This repository contains the working MVP and its supporting project documentation.

## MVP features

Registration/login/logout, owner-scoped task CRUD, title search, status and priority filters, due-date sorting, infinite loading backed by server pagination, status summary aggregation, responsive dashboard states, API validation, and security middleware. Automated API validation and authentication tests are included. See [known limitations](docs/14-TESTING.md) and [deployment notes](docs/15-DEPLOYMENT.md).

## Stack

React + Vite + JavaScript, Tailwind CSS, Axios, React Hook Form/Zod, TanStack Query, Express/Node LTS, MongoDB/Mongoose, JWT in HTTP-only cookies, Helmet, rate limiting, and automated tests. See [technology decisions](docs/03-TECH_STACK.md) and [ADRs](docs/17-DECISIONS.md).

## Documentation

[Requirements](docs/01-REQUIREMENTS.md) · [PRD](docs/02-PRD.md) · [Architecture](docs/04-ARCHITECTURE.md) · [Database](docs/05-DATABASE.md) · [API](docs/06-API.md) · [Security](docs/08-SECURITY.md) · [Tasks](docs/13-TASKS.md) · [Testing](docs/14-TESTING.md)

## API endpoints

Base path: `/api`. Task endpoints require authentication; task creation, update, deletion, and logout also require the CSRF header described in [API documentation](docs/06-API.md).

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register and start a session |
| POST | `/api/auth/login` | Log in and start a session |
| POST | `/api/auth/logout` | End the current session |
| GET | `/api/auth/me` | Get the current user |
| GET | `/api/tasks` | Search, filter, sort, and paginate owned tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/summary` | Get task counts grouped by status |
| GET | `/api/tasks/:id` | Get one owned task |
| PUT | `/api/tasks/:id` | Update one owned task |
| DELETE | `/api/tasks/:id` | Delete one owned task |

`GET /api/tasks` accepts `search`, `status`, `priority`, `sort`, `page`, and `limit`. Request and response examples, validation rules, and status codes are in [docs/06-API.md](docs/06-API.md).

## Current status

The client and server are implemented, and the public repository and live deployment have been published. Local API tests, lint, and the client production build have been run; see [project status](PROJECT_STATUS.md) for evidence. In this workspace the declared Tailwind and TanStack Table packages are missing, so Vite builds with handwritten CSS and the semantic native table fallback. Production hosting settings and secrets are managed in Vercel and Render, not committed here.

## Structure

```text
client/src/
├── App.jsx                 # route composition and auth gates
├── main.jsx                # app providers and bootstrap
├── components/             # shared sidebar, table, and UI primitives
├── context/                # authenticated session state
├── features/
│   ├── auth/                # login and registration UI
│   └── tasks/               # dashboard, task UI, and API calls
└── lib/                     # shared client utilities
server/src/                  # Express config, routes, controllers, schemas, models
shared/                      # Zod contracts shared by client and server
docs/                        # requirements, design, operations, and testing
agents/                      # logical agent role instructions
```

Keep screens and task behavior with their feature. Shared components belong under `client/src/components/`; the client entry point remains a small provider/bootstrap file.

## Local setup

Use Node.js LTS and MongoDB Atlas or a local MongoDB instance. In PowerShell, copy `.env.example` to the repository root as `.env`; the API explicitly loads that file. Optionally copy `client/.env.example` to `client/.env` to override the API URL. Set `MONGODB_URI` and a strong `JWT_SECRET`. Run `npm.cmd install` once from the repository root. In separate terminals, run `npm.cmd run dev:server` and `npm.cmd run dev:client`. The default API URL is `http://localhost:5000/api`. API tests run with `npm.cmd test`; `npm.cmd run lint` and `npm.cmd run build` run static checks and a client production build. Keep `.env` files out of Git.

## Verification and known limitations

The user has confirmed live task create, update, and delete behavior, database persistence, and the mobile filter layout. Automated route tests use mocked Mongoose calls; they do not exercise a real MongoDB instance. There are no automated React component or browser end-to-end tests, so those live and mobile checks remain manual evidence.

The client package manifest and `package-lock.json` are currently out of sync: the lockfile does not include the declared `clsx`, `tailwind-merge`, `@tanstack/react-table`, `tailwindcss`, and `@tailwindcss/vite` dependencies. A clean `npm ci` install has not been verified; synchronize the lockfile before relying on `npm ci` for a fresh checkout.

## Implementation decisions

The MVP uses Express/Mongoose with owner-scoped queries, a JWT in an HTTP-only cookie, Zod validation, server-side pagination, and MongoDB aggregation. See [architecture decisions](docs/17-DECISIONS.md) for alternatives and consequences.

## Submission checklist

Public repository; meaningful commits; README/setup/API docs; `.env.example`; sample data only; no secrets; tests and known limitations documented.
