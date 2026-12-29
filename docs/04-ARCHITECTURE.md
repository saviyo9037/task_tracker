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

`server/routes` declares URLs; `middleware` handles cross-cutting concerns; `controllers` translate HTTP; `services` contain reusable business/query logic only when needed; `models` own persistence. `client/src/features/{auth,tasks}` own screens and task behavior; `components` contains reusable UI; `context` owns the current session; `lib` contains API helpers. UI never builds Mongo queries; controllers never render UI.

## Request lifecycle

Request → size/security/rate middleware → route → auth (except auth routes) → Zod parse → controller/service → ownership-constrained Mongoose query → consistent response or centralized error mapper.

## Auth and state

Register/login hash/check password and set cookie. `GET /me` hydrates auth context. Query manages task/summary server state and invalidates after mutations; Context stores only current user and auth bootstrap status.

## Error strategy

Use `{ success:false, error:{ code, message, fields? } }`; log safe server detail, return no stack/secrets. Map validation 400, unauthenticated 401, forbidden/not-owned 404, conflict 409, unexpected 500.

## Folders

```text
client/src/
├── App.jsx                 # route composition and auth gates
├── main.jsx                # providers, router, and global styles
├── context/                # current user/session context
├── components/             # shared sidebar, table, and UI primitives
├── features/
│   ├── auth/AuthPage.jsx   # login and registration
│   └── tasks/              # dashboard, task UI, and task API calls
├── lib/                    # shared client utilities
└── *.css                   # global layout and theme layers

server/src/
├── config/ middleware/ models/ controllers/ routes/ schemas/
├── app.js
└── server.js
```

Keep abstractions local until reused. Do not add a `services` layer for simple controller operations.
