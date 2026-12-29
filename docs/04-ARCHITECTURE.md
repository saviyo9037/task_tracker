# 04 — Architecture

## System
Browser React client → Express REST API → Mongoose → MongoDB. Authenticated requests carry an HTTP-only cookie. Same-origin deployment is preferred for simplicity; separate origins require explicit CORS and credentials.

```mermaid
flowchart LR
 UI[React feature UI] --> Q[Query/API client]
 Q --> API[Express routes]
 API --> MW[Auth/validation/error middleware]
 MW --> C[Controllers]
 C --> S[Services where query logic is non-trivial]
 S --> M[Mongoose models]
 M --> DB[(MongoDB)]
```

## Backend MVC and frontend boundaries
`server/routes` declares URLs; `middleware` handles cross-cutting concerns; `controllers` translate HTTP; `services` contain reusable business/query logic only when needed; `models` own persistence. `client/features/{auth,tasks}` own screens/hooks/forms; `components` contains genuinely reusable UI; `lib` contains API/query setup. UI never builds Mongo queries; controllers never render UI.

## Request lifecycle
Request → size/security/rate middleware → route → auth (except auth routes) → Zod parse → controller/service → ownership-constrained Mongoose query → consistent response or centralized error mapper.

## Auth and state
Register/login hash/check password and set cookie. `GET /me` hydrates auth context. Query manages task/summary server state and invalidates after mutations; Context stores only current user and auth bootstrap status.

## Error strategy
Use `{ success:false, error:{ code, message, fields? } }`; log safe server detail, return no stack/secrets. Map validation 400, unauthenticated 401, forbidden/not-owned 404, conflict 409, unexpected 500.

## Planned folders
`server/{config,middleware,models,controllers,services,routes,schemas,app.js,server.js}`; `client/{app,components,features,lib,pages,styles}`. Keep abstractions local until reused.
