# 15 — Local Setup and Deployment

No production deployment is configured by this project. The steps below describe local setup and deployment options; they do not claim a live deployment.

## Windows local setup

Install a supported Node.js LTS release and Git. Use MongoDB Atlas or install a local MongoDB service. From PowerShell at the repository root:

```powershell
Copy-Item .env.example .env
Copy-Item client/.env.example client/.env
npm.cmd install
```

Edit the root `.env` with the API/database values below. The server explicitly loads the root file. `client/.env` is read by Vite and must contain only browser-safe settings. In separate terminals at the repository root, start:

```powershell
npm.cmd run dev:server
npm.cmd run dev:client
```

The API listens on port 5000 and the Vite client on 5173. Verify `GET http://localhost:5000/api/health`, then use the login/register page at `http://localhost:5173`. Quality commands are `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build`.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NODE_ENV` | API | `development` locally; `production` to enable Secure cookies |
| `PORT` | API | Express port, default 5000 |
| `MONGODB_URI` | API | Atlas or local database connection string |
| `JWT_SECRET` | API | Long random signing secret; never expose to the client |
| `JWT_EXPIRES_IN` | API | JWT lifetime, default `1d` |
| `CLIENT_ORIGIN` | API | Exact allowed browser origin, e.g. `http://localhost:5173` |
| `COOKIE_NAME` | API | Session cookie name, default `taskflow_token` |
| `VITE_API_BASE_URL` | Client | API base URL; default `http://localhost:5000/api`; public configuration only |

Do not place MongoDB credentials or JWT secrets in a `VITE_` variable. Do not commit either `.env` file; `.env.example` contains placeholders only.

## MongoDB Atlas

Create a development database user with only the permissions the app needs, select a database name in the URI, and restrict Network Access to the development/deployment egress IPs where practical. Put the URI in root `.env`, never in client configuration. For a production database use a separate user/secret, restrict access, and enable backups. A successful API health response alone does not prove MongoDB connectivity; the server must also log its database-connected message and a disposable-database CRUD/index check must pass.

## Recommended production model: Vercel client + Render API

```text
Browser
  https://taskflow.example.com
       │ HTTPS, Axios withCredentials, VITE_API_BASE_URL
       ▼
  https://api.example.com/api  ──────► Express on Render
                                          │ MONGODB_URI (secret)
                                          ▼
                                     MongoDB Atlas
```

Use custom subdomains under the same registrable domain: Vercel serves `taskflow.example.com`; Render serves `api.example.com`. This is cross-origin, so the API needs exact-origin credentialed CORS, but it remains same-site for the browser's `SameSite=Lax` cookie. Do not use the default `*.vercel.app` frontend and `*.onrender.com` API together with the current cookie settings; those are cross-site and the browser may omit the cookie on Axios requests. Supporting those defaults would require a reviewed `SameSite=None; Secure` and CSRF design, which this app does not currently implement.

### Render API service

1. Create a Render **Web Service** from the public Git repository. Keep the service root at the repository root because the API imports `shared/validation.js` and uses the root npm workspace lockfile.
2. Set the build command to `npm ci` and start command to `npm run start --workspace server`.
3. Add these variables in the Render service's **Environment** settings: `NODE_ENV=production`, `MONGODB_URI` (Atlas connection string), `JWT_SECRET` (long random secret), `JWT_EXPIRES_IN=1d`, `CLIENT_ORIGIN=https://taskflow.example.com`, and `COOKIE_NAME=taskflow_token`. Render supplies `PORT`; the server reads it.
4. In Atlas Network Access, allow the Render service's outbound IP ranges for its region. Prefer the listed Render ranges or dedicated outbound IPs over `0.0.0.0/0`.
5. Set the Render health check path to `/api/health`. Verify the service logs show database connection and that `GET https://api.example.com/api/health` returns the TaskFlow health JSON.

### Vercel React client

1. Import the same repository as a Vercel project. Keep the project root at the repository root so Vercel can use the npm workspace lockfile.
2. Configure **Framework Preset: Other**, install command `npm ci`, build command `npm run build --workspace client`, and output directory `client/dist`.
3. Add the public build-time variable `VITE_API_BASE_URL=https://api.example.com/api` to the Vercel Production environment. Preview deployments need a separate API/CORS arrangement or an allowed preview origin; the API currently accepts one exact `CLIENT_ORIGIN` value.
4. Add `taskflow.example.com` to the Vercel project and `api.example.com` to the Render service, then follow each platform's DNS instructions. Use HTTPS on both.
5. If direct reload of `/dashboard` or `/tasks/:id` returns a 404, add a Vercel SPA rewrite that serves `/index.html` for client-side routes.
6. After changing Vercel environment variables, trigger a new deployment because `VITE_API_BASE_URL` is embedded in the client build.

Vercel stores environment variables per Development, Preview, and Production environment; Render stores API runtime variables in that service's Environment settings. Keep JWT and MongoDB values only in Render. The only value on Vercel is the public API URL. Do not upload `.env` files to either service.

### Same-origin alternative

If you put a reverse proxy in front of both services, expose the client and API under one HTTPS origin and route `/api` to Express. Set the client API base URL to that origin. This avoids cross-origin CORS and keeps the current Lax cookie model. The proxy configuration is not included in this repository.

Platform references: [Vercel Vite/React deployment](https://vercel.com/docs/frameworks/frontend), [Vercel build settings](https://vercel.com/docs/builds/configure-a-build), [Vercel environment variables](https://vercel.com/docs/environment-variables), [Render Node/Express service](https://render.com/docs/deploy-node-express-app), [Render monorepos](https://render.com/docs/monorepo-support), [Render environment variables](https://render.com/docs/configure-environment-variables), [Render health checks](https://render.com/docs/health-checks), and [Render outbound IPs](https://render.com/docs/outbound-ip-addresses).

## Production verification checklist

- HTTPS works; production cookie is HttpOnly, Secure, and has the intended SameSite policy.
- API origin and CORS allowlist are exact; cross-site cookie use has an explicit CSRF defense.
- MongoDB user and network access are least privilege; indexes and owner isolation are verified on a disposable database.
- Registration, login/logout, expired session, CRUD, search/filters, sort/pagination, summary and empty state work against production-like services.
- Mobile layout, keyboard dialogs, focus restoration, and error/loading states pass manual review.
- Logs contain no passwords, JWTs, database URIs or stack traces; environment values are stored only in host secrets.
- `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build` pass; a rollback procedure and known limitations are recorded.
