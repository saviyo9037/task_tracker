# 03 — Technology Stack

## Runtime dependencies

| Dependency                        | Purpose                                                       | State                                                                       |
| --------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------- |
| React, React DOM                  | UI components and browser rendering                           | Required                                                                    |
| Vite, `@vitejs/plugin-react`      | Dev server, production build, JSX transform                   | Required                                                                    |
| Tailwind CSS, `@tailwindcss/vite` | Utility CSS and Vite integration                              | Declared; packages missing in current install; handwritten CSS still builds |
| React Router DOM                  | Login/register/dashboard routes and redirects                 | Required                                                                    |
| Axios                             | JSON API calls, credentials, and 401 handling                 | Required                                                                    |
| React Hook Form                   | Form state and submission                                     | Required                                                                    |
| Zod, `@hookform/resolvers`        | Shared client/server validation and form errors               | Required                                                                    |
| TanStack React Query              | Session-independent server cache, query/mutation invalidation | Required                                                                    |
| TanStack React Table              | Table row/cell rendering                                      | Declared but missing locally; Vite selects native semantic table fallback   |
| `clsx`, `tailwind-merge`          | Compose conditional and conflict-free utility classes         | Declared but missing locally; used by the shared `cn` helper if installed   |
| Lucide React                      | Consistent action and navigation icons                        | Required                                                                    |
| Express                           | HTTP API routing and middleware                               | Required                                                                    |
| Mongoose                          | MongoDB schemas, indexes, and owner-scoped queries            | Required                                                                    |
| `jsonwebtoken`                    | Signed expiring session token                                 | Required                                                                    |
| `bcryptjs`                        | Password hashing and comparison                               | Required                                                                    |
| `cookie-parser`                   | Parse the HTTP-only JWT cookie                                | Required                                                                    |
| `dotenv`                          | Load the root server `.env`                                   | Required                                                                    |
| Helmet                            | Security response headers                                     | Required                                                                    |
| `express-rate-limit`              | Limit authentication and API request rates                    | Required                                                                    |
| Zod                               | Authoritative API request validation                          | Required; shared schema package, no second validator                        |

## Development and testing dependencies

| Dependency/tool              | Purpose                                            | State                                     |
| ---------------------------- | -------------------------------------------------- | ----------------------------------------- |
| Node.js built-in test runner | Run automated server tests without a second runner | Selected; `npm test`                      |
| Supertest                    | Exercise Express routes in-process                 | Installed; used by tests                  |
| ESLint                       | JavaScript static checks                           | Installed; flat config at repository root |
| Prettier                     | Format source and Markdown                         | Installed at root                         |
| React Testing Library        | Browser-like component behavior tests              | Optional, not installed                   |
| MongoDB Memory Server        | Disposable Mongo integration tests                 | Optional, not installed                   |
| Postman                      | Manual API inspection                              | Optional external tool                    |
| Git/GitHub                   | History and repository submission                  | Required                                  |

Current Supertest cases stub Mongoose model calls. They verify request/controller contracts but do not replace a real MongoDB integration pass.

## Required vs optional

`cors` is not installed because `server/src/app.js` implements a small exact-origin credentialed CORS policy. `date-fns` is omitted because dates stay `YYYY-MM-DD`. Sonner is omitted because inline feedback covers the MVP; Vitest is omitted because Node's built-in test runner is selected. TanStack Table and shadcn component files are selected when dependencies/components exist; semantic native controls remain the fallback. Do not add Redux, a second schema validator, or a second HTTP client.

## Compatibility policy

Use current mutually compatible stable releases at implementation time, pin exact versions in lockfiles, and verify Node LTS support before installation. For the two-day delivery, avoid optional packages unless a requirement cannot be met without them.

The committed lockfile pins the installed versions. The current environment successfully built the Vite client, ran ESLint 9.22.0 with the repository flat config, and ran the Node test suite on its installed Node runtime. Re-check the Node LTS version and perform a clean `npm ci` in CI before release.
