# TaskFlow

TaskFlow is a MERN task-management application for a technical assessment. Authenticated users manage their own tasks from a responsive dashboard. This repository contains the working MVP and its supporting project documentation.

## MVP features

Registration/login/logout, owner-scoped task CRUD, title search, status and priority filters, due-date sorting, infinite loading backed by server pagination, status summary aggregation, responsive dashboard states, API validation, and security middleware. Automated API validation and authentication tests are included. See [known limitations](docs/14-TESTING.md) and [deployment notes](docs/15-DEPLOYMENT.md).

## Stack

React + Vite + JavaScript, Tailwind CSS, Axios, React Hook Form/Zod, TanStack Query, Express/Node LTS, MongoDB/Mongoose, JWT in HTTP-only cookies, Helmet, rate limiting, and automated tests. See [technology decisions](docs/03-TECH_STACK.md) and [ADRs](docs/17-DECISIONS.md).

## Documentation

[Requirements](docs/01-REQUIREMENTS.md) · [PRD](docs/02-PRD.md) · [Architecture](docs/04-ARCHITECTURE.md) · [Database](docs/05-DATABASE.md) · [API](docs/06-API.md) · [Security](docs/08-SECURITY.md) · [Tasks](docs/13-TASKS.md) · [Testing](docs/14-TESTING.md)

## Current status

The client and server are implemented. Local API tests, lint, and the client production build have been run; see [project status](PROJECT_STATUS.md) for evidence and remaining checks. In this workspace the declared Tailwind and TanStack Table packages are missing, so Vite builds with handwritten CSS and the semantic native table fallback. No production deployment is configured by this repository.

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

## Remaining verification

The current environment has no reachable local MongoDB service, and mobile UI checks need a real narrow browser viewport. Run those checks before calling the assessment fully verified. See [testing](docs/14-TESTING.md) for exact cases.

## Submission checklist

Public repository; meaningful commits; README/setup/API docs; `.env.example`; sample data only; no secrets; tests and known limitations documented.
