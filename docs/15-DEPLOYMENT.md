# 15 — Deployment

No deployment occurs in this phase. Windows local setup after approval: install Node LTS and Git; choose MongoDB Atlas or local MongoDB; copy `.env.example` to server `.env`; install dependencies in client/server; run API and Vite dev servers with documented scripts. Never commit `.env`.

Required variables: `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN`, and cookie name. Atlas needs a database user, network access limited to development/deployment IPs, and least privilege. Production uses HTTPS, Secure/Lax cookies, explicit origin/credentials, and a strong secret.

Optional deployment: Vercel for client and Render for API, with environment variables configured in each platform; or same-origin hosting to avoid cross-origin cookie complexity. Build client, start API, verify health/auth/task flows, cookie flags, CORS, logs, and no secrets in output. The final checklist includes registration, login, CRUD, filters, summary, mobile smoke, tests, and rollback notes.
