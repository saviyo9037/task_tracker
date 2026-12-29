# 03 — Technology Stack

## Runtime
Node.js LTS + Express: HTTP server and routing. MongoDB + Mongoose: document storage, schemas, indexes. `jsonwebtoken`: signed session token. `bcryptjs`: password hashing without native build friction. `cookie-parser`: signed/HTTP cookie parsing. `dotenv`: environment loading. `helmet`: headers. `express-rate-limit`: abuse control. `cors`: only when origins differ.

## Frontend
React + Vite: UI and fast build. React Router DOM: route guards/navigation. Tailwind CSS: constrained utility styling. Axios: HTTP client with credentials/interceptors. React Hook Form: performant forms. Zod + `@hookform/resolvers`: shared-style form schemas and messages. TanStack React Query: server cache, mutations, invalidation. Context API: minimal auth/session UI state only. Lucide React: consistent icons. Sonner: non-blocking feedback. `date-fns`: optional date formatting only.

## Quality/development
Vitest: unit/component runner. Supertest: HTTP integration. React Testing Library: behavior-focused UI tests. MongoDB Memory Server: isolated database tests. ESLint + Prettier: consistency. Postman: manual API collection. Git/GitHub: versioning/submission.

## Required vs optional
Required: React, Vite, Tailwind, Router, Axios, RHF, Zod/resolvers, Query, Express, Mongoose, JWT, bcryptjs, cookie-parser, dotenv, Helmet, rate limit, and test essentials. Optional: CORS (same-origin can avoid it), date-fns (native ISO handling is enough), Sonner (inline alerts can replace it), Postman (manual tool, not runtime). Do not add Redux, a second schema validator, or a second HTTP client.

## Compatibility policy
Use current mutually compatible stable releases at implementation time, pin exact versions in lockfiles, and verify Node LTS support before installation. For the one-day delivery, avoid optional packages unless a requirement cannot be met without them.
