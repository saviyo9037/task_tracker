# 08 — Security

JWT is signed with a strong environment secret, expires in 1 day for MVP, and is stored in an HttpOnly cookie (`Secure` in production, `SameSite=Lax`). Passwords use bcryptjs with cost 12; hashes are excluded from responses.

Auth middleware verifies the JWT and attaches server-derived `req.user.id`. Ownership is enforced in every task query. Login and registration reject a supplied browser `Origin` that differs from `CLIENT_ORIGIN`. Successful login/registration set a readable `taskflow_csrf` cookie containing a random nonce and HMAC signature bound to the raw session JWT. The Axios client copies it into `X-CSRF-Token` for unsafe requests. Middleware compares cookie/header in constant time and verifies the signature before task writes and logout. The CSRF cookie is not HttpOnly because the client must read it; the JWT remains HttpOnly. Both cookies use `SameSite=Lax`, `Secure` in production, and `Path=/`. CORS allows only `CLIENT_ORIGIN`, credentials, and the CSRF header; never use `*`.

Use Helmet, JSON body limit (e.g. 100kb), route-aware rate limits (auth stricter), Zod strict schemas, escaped search regex, Mongoose typed queries, output encoding/React escaping, and no raw HTML. Store secrets in environment/deployment secret stores; commit only `.env.example`. Generic auth errors and centralized safe logging prevent disclosure.

Production checklist: HTTPS, Secure cookies, strong secret, restricted CORS, Mongo network/user least privilege, rotated secrets, dependency audit, rate limits, no debug stack traces, backups, log redaction, tested logout/expiry, and no sample credentials.
