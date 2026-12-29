# 08 — Security

JWT is signed with a strong environment secret, expires in 1 day for MVP, and is stored in an HttpOnly cookie (`Secure` in production, `SameSite=Lax`; `SameSite=None` requires Secure and explicit CSRF protection). Logout clears the cookie. Passwords use bcryptjs with cost 12; hashes are excluded from responses.

Auth middleware verifies token and attaches server-derived `req.user.id`. Ownership is enforced in every task query. Add CSRF tokens/double-submit protection if cross-site cookie deployment or unsafe cross-origin requests are required; same-origin plus Lax is the default. CORS, if needed, uses an allowlist and credentials, never `*`.

Use Helmet, JSON body limit (e.g. 100kb), route-aware rate limits (auth stricter), Zod strict schemas, escaped search regex, Mongoose typed queries, output encoding/React escaping, and no raw HTML. Store secrets in environment/deployment secret stores; commit only `.env.example`. Generic auth errors and centralized safe logging prevent disclosure.

Production checklist: HTTPS, Secure cookies, strong secret, restricted CORS, Mongo network/user least privilege, rotated secrets, dependency audit, rate limits, no debug stack traces, backups, log redaction, tested logout/expiry, and no sample credentials.
