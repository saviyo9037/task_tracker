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
| `VITE_API_BASE_URL` | Client | Non-Vercel API base URL override; default `http://localhost:5000/api`; public configuration only. Vercel builds always use `/api`. |

Do not place MongoDB credentials or JWT secrets in a `VITE_` variable. Do not commit either `.env` file; `.env.example` contains placeholders only.

## MongoDB Atlas

Create a development database user with only the permissions the app needs, select a database name in the URI, and restrict Network Access to the development/deployment egress IPs where practical. Put the URI in root `.env`, never in client configuration. For a production database use a separate user/secret, restrict access, and enable backups. A successful API health response alone does not prove MongoDB connectivity; the server must also log its database-connected message and a disposable-database CRUD/index check must pass.

## Production model: same-origin Vercel proxy to Render API

```text
Browser
  https://taskflow.vercel.app/api/*
       │ same-origin request; HttpOnly Secure Lax cookie
       ▼
  Vercel rewrite in client/vercel.json
       │ server-side proxy
       ▼
  https://task-tracker-m7kx.onrender.com/api/* ──► Express ──► MongoDB Atlas
```

`client/vercel.json` rewrites `/api/:path*` to the Render API and sends other paths to `/index.html` for React Router. The browser calls the Vercel origin for both login and tasks, so the session cookie stays same-origin. Axios `withCredentials` remains enabled; the secure, HttpOnly, SameSite=Lax cookie settings do not need to change. The API URL in the rewrite must match the deployed Render service URL.

### Render API service

1. Create a Render **Web Service** from the public Git repository. Keep the service root at the repository root because the API imports `shared/validation.js` and uses the root npm workspace lockfile.
2. Set the build command to `npm ci` and start command to `npm run start --workspace server`.
3. Add these variables in the Render service's **Environment** settings: `NODE_ENV=production`, `MONGODB_URI` (Atlas connection string), `JWT_SECRET` (long random secret), `JWT_EXPIRES_IN=1d`, `CLIENT_ORIGIN=https://your-taskflow.vercel.app`, and `COOKIE_NAME=taskflow_token`. Replace the example with the exact Vercel origin. Render supplies `PORT`; the server reads it.
4. In Atlas Network Access, allow the Render service's outbound IP ranges for its region. Prefer the listed Render ranges or dedicated outbound IPs over `0.0.0.0/0`.
5. Set the Render health check path to `/api/health`. Verify the service logs show database connection and that `GET https://api.example.com/api/health` returns the TaskFlow health JSON.

### Vercel React client

1. Import the same repository as a Vercel project. Keep the project root at the repository root so Vercel can use the npm workspace lockfile.
2. Configure **Framework Preset: Other**, install command `npm ci`, build command `npm run build --workspace client`, and output directory `client/dist`.
3. Ensure Vercel system environment variables are available to builds (the Vercel system-variable setting must be enabled). The build detects Vercel's `VERCEL=1` marker and forces the browser API base URL to `/api`, regardless of the existing `VITE_API_BASE_URL` value or its Secret classification. Do not change that legacy variable to test this behavior.
4. Deploy. Verify `https://your-taskflow.vercel.app/api/health` returns the API health JSON and reload `/dashboard` directly to verify the SPA fallback. In the browser Network panel, confirm login and subsequent `/api/auth/me` and `/api/tasks` requests use the Vercel origin and carry credentials.
5. If you add a custom Vercel domain, update Render's `CLIENT_ORIGIN` to that exact HTTPS origin and redeploy Render. The rewrite still targets the Render API URL.

#### Fresh Preview verification without a branch override

Create a new Git branch from the source that includes this Vercel detection change, and ensure the Preview deployment has no branch-specific `VITE_API_BASE_URL` override. Keep the existing shared Preview Secret in place. Open the fresh preview's deployment build log and confirm Vercel system environment variables are available; the app's Vercel build marker must be `VERCEL=1`. Then verify the preview's `/api/health`, sign in, and confirm the next task and session requests go to `https://<preview-host>/api/...` rather than the Render hostname. Confirm a direct refresh of `/dashboard` works too. This proves the stale shared value is ignored by a Vercel build. If the marker is unavailable, enable Vercel system environment variables and create another deployment; do not diagnose the test by editing the shared Secret.

Vercel stores environment variables per Development, Preview, and Production environment; Render stores API runtime variables in that service's Environment settings. Keep JWT and MongoDB values only in Render. Vercel does not need a `VITE_API_BASE_URL` setting for deployed builds; the old shared Secret can remain until it is separately retired. Do not upload `.env` files to either service. Use a staging Render service/database for Preview if you do not want preview builds to use production data.

### Same-origin alternative

The committed Vercel rewrite is the same-origin proxy for this project. Other hosting platforms can use an equivalent reverse proxy: expose the client and `/api` under one HTTPS origin, keep the API upstream private where possible, and set the client base URL to `/api`.

Platform references: [Vercel Vite/React deployment](https://vercel.com/docs/frameworks/frontend), [Vercel build settings](https://vercel.com/docs/builds/configure-a-build), [Vercel environment variables](https://vercel.com/docs/environment-variables), [Render Node/Express service](https://render.com/docs/deploy-node-express-app), [Render monorepos](https://render.com/docs/monorepo-support), [Render environment variables](https://render.com/docs/configure-environment-variables), [Render health checks](https://render.com/docs/health-checks), and [Render outbound IPs](https://render.com/docs/outbound-ip-addresses).

## Production verification checklist

- HTTPS works; production cookie is HttpOnly, Secure, and has the intended SameSite policy.
- API origin and CORS allowlist are exact; cross-site cookie use has an explicit CSRF defense.
- MongoDB user and network access are least privilege; indexes and owner isolation are verified on a disposable database.
- Registration, login/logout, expired session, CRUD, search/filters, sort/pagination, summary and empty state work against production-like services.
- Mobile layout, keyboard dialogs, focus restoration, and error/loading states pass manual review.
- Logs contain no passwords, JWTs, database URIs or stack traces; environment values are stored only in host secrets.
- `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build` pass; a rollback procedure and known limitations are recorded.
