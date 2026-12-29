# 06 — REST API Contract

Base URL is `http://localhost:5000/api` in local development. All endpoint paths below are relative to `/api`. Requests with JSON bodies send `Content-Type: application/json`; successful JSON responses send the same content type. Browser requests use `withCredentials: true` so the session cookie is sent automatically.

## Common response and access rules

Success responses use `{ "success": true, "data": ..., "meta": ... }`. `meta` is omitted when not applicable. Errors use `{ "success": false, "error": { "code": "...", "message": "...", "fields": { "field": "..." } } }`; `fields` appears for validation errors.

The server sets `taskflow_token` as an HttpOnly, SameSite=Lax cookie, Secure in production, with a one-day lifetime. It also sets a readable `taskflow_csrf` cookie; clients copy its value into `X-CSRF-Token` for unsafe requests. The token is HMAC-signed and bound to the session JWT. No request accepts a client-supplied owner ID. Every task query derives `userId` from the verified JWT subject. A valid ID that is missing or owned by another user returns the same 404 response. A malformed ID returns 400. CORS uses the exact `CLIENT_ORIGIN`, credentials, and allows `X-CSRF-Token`; it never uses a wildcard origin. Unexpected failures use 500 `INTERNAL_ERROR`; invalid CSRF proof uses 403 `CSRF_INVALID`; applicable route limits use 429 `RATE_LIMITED`.

### `POST /api/auth/register`

- **Purpose/auth:** Create an account and start a session; public.
- **Headers/body:** `Content-Type: application/json`; `{ "name": "Asha Rao", "email": "asha@example.com", "password": "correct-horse-24" }`.
- **Query:** None.
- **Validation:** Trim name and email; name 2–50 chars; valid email at most 254 chars normalized lowercase; password 8–72 UTF-8 bytes and not trimmed; unknown fields rejected. The frontend checks `confirmPassword` and omits it from the API request.
- **Authorization:** No task owner field is accepted; a supplied browser `Origin` must match `CLIENT_ORIGIN`.
- **Success:** 201, safe user `{ "success": true, "data": { "id": "0123456789abcdef01234567", "name": "Asha Rao", "email": "asha@example.com" } }`; sets session and CSRF cookies.
- **Errors:** 400 `VALIDATION_ERROR`; 403 `CSRF_INVALID` for a mismatched browser origin; 409 `EMAIL_IN_USE`; 429 `RATE_LIMITED`.

### `POST /api/auth/login`

- **Purpose/auth:** Verify credentials and start a session; public.
- **Headers/body:** `Content-Type: application/json`; `{ "email": "asha@example.com", "password": "correct-horse-24" }`.
- **Query:** None.
- **Validation:** Valid normalized email; password 8–72 UTF-8 bytes; unknown fields rejected.
- **Authorization:** Password is checked against the stored bcrypt hash; no user ID is accepted; a supplied browser `Origin` must match `CLIENT_ORIGIN`.
- **Success:** 200, same safe user shape as registration; sets session and CSRF cookies.
- **Errors:** 400 `VALIDATION_ERROR`; 401 `INVALID_CREDENTIALS` with generic message; 403 `CSRF_INVALID` for a mismatched browser origin; 429 `RATE_LIMITED`.

### `POST /api/auth/logout`

- **Purpose/auth:** Clear the session; public and idempotent.
- **Headers/body/query:** `X-CSRF-Token` and cookies are required when a session cookie is present; no body or query.
- **Validation/authorization:** CSRF cookie/header must match and be signed for the session cookie. Without a session cookie, logout still clears both cookies.
- **Success:** 204 with empty body and expired cookie.
- **Errors:** 403 `CSRF_INVALID`; 429 `RATE_LIMITED`.
- **Empty response example:** No JSON body.

### `GET /api/auth/me`

- **Purpose/auth:** Read the current session user; authenticated by `taskflow_token` cookie.
- **Headers/body/query:** No request body or query.
- **Validation/authorization:** JWT signature and expiry are verified; user ID comes from token subject.
- **Success:** 200 `{ "success": true, "data": { "id": "0123456789abcdef01234567", "name": "Asha Rao", "email": "asha@example.com" } }`; refreshes the CSRF cookie for the current session.
- **Errors:** 401 `UNAUTHENTICATED`; 429 `RATE_LIMITED`.

### `GET /api/tasks`

- **Purpose/auth:** List the current user's tasks; authenticated.
- **Headers/body:** Cookie required; no body.
- **Query:** `search` (optional, trimmed, max 100 chars); `status` = `Pending|In Progress|Completed`; `priority` = `Low|Medium|High`; `sort` = `dueDateAsc|dueDateDesc|createdDesc` (default `dueDateAsc`); `page` positive integer (default 1); `limit` 1–50 (default 10). Unknown or repeated scalar query fields are rejected.
- **Validation/authorization:** Strict query schema; query always includes the token-derived owner ID; search text is regex escaped.
- **Success:** 200 `{ "success": true, "data": [{ "_id": "111111111111111111111111", "title": "Plan demo", "description": "Review requirements", "status": "Pending", "priority": "High", "dueDate": "2026-12-31" }], "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 } }`.
- **Errors:** 400 `VALIDATION_ERROR`; 401 `UNAUTHENTICATED`; 429 `RATE_LIMITED`.

### `POST /api/tasks`

- **Purpose/auth:** Create a task for the current user; authenticated.
- **Headers/body:** Session cookie, `X-CSRF-Token`, JSON content type; `{ "title": "Plan demo", "description": "Review requirements", "status": "Pending", "priority": "High", "dueDate": "2026-12-31" }`.
- **Query:** None.
- **Validation:** Title trimmed, 3–100 chars; description optional, max 1000; status and priority from exact enums; due date is a real `YYYY-MM-DD` calendar date. Unknown fields, including `userId`, are rejected.
- **Authorization:** Server assigns `userId` from the verified session.
- **Success:** 201 `{ "success": true, "data": { "_id": "111111111111111111111111", "title": "Plan demo", "description": "Review requirements", "status": "Pending", "priority": "High", "dueDate": "2026-12-31" } }`.
- **Errors:** 400 `VALIDATION_ERROR`; 401 `UNAUTHENTICATED`; 403 `CSRF_INVALID`; 429 `RATE_LIMITED`.

### `GET /api/tasks/summary`

- **Purpose/auth:** Return counts by task status; authenticated.
- **Headers/body:** Cookie required; no body.
- **Query:** Optional `status` and `priority` filters, with the same enum values as the task list. Search, sort, page, limit, and unknown fields are rejected.
- **Validation/authorization:** Aggregate match includes the token-derived owner ID and any valid filters.
- **Success:** 200 `{ "success": true, "data": { "counts": { "Pending": 2, "In Progress": 1, "Completed": 3 }, "total": 6 } }`; absent statuses are returned as zero.
- **Errors:** 400 `VALIDATION_ERROR`; 401 `UNAUTHENTICATED`; 429 `RATE_LIMITED`.

### `GET /api/tasks/:id`

- **Purpose/auth:** Read one owned task; authenticated.
- **Headers/body/query:** Cookie required; no body or query; `:id` is a MongoDB ObjectId.
- **Validation/authorization:** Malformed ID is rejected before querying; lookup includes both `_id` and session-derived `userId`.
- **Success:** 200 `{ "success": true, "data": { "_id": "111111111111111111111111", "title": "Plan demo", "description": "Review requirements", "status": "Pending", "priority": "High", "dueDate": "2026-12-31" } }`.
- **Errors:** 400 `VALIDATION_ERROR` with `fields.id`; 401 `UNAUTHENTICATED`; 404 `TASK_NOT_FOUND` for missing or other-user task.

### `PUT /api/tasks/:id`

- **Purpose/auth:** Replace the editable fields of one owned task; authenticated.
- **Headers/body:** Session cookie, `X-CSRF-Token`, and JSON content type; full `{ "title": "Plan demo", "description": "Review requirements", "status": "In Progress", "priority": "High", "dueDate": "2026-12-31" }` body required.
- **Query:** None.
- **Validation/authorization:** Same task rules as create; malformed ID is 400; update filter includes `_id` and session-derived `userId`; ownership fields are rejected.
- **Success:** 200 `{ "success": true, "data": { "_id": "111111111111111111111111", "title": "Plan demo", "description": "Review requirements", "status": "In Progress", "priority": "High", "dueDate": "2026-12-31" } }`.
- **Errors:** 400 `VALIDATION_ERROR`; 401 `UNAUTHENTICATED`; 403 `CSRF_INVALID`; 404 `TASK_NOT_FOUND`.

### `DELETE /api/tasks/:id`

- **Purpose/auth:** Delete one owned task; authenticated.
- **Headers/body/query:** Session cookie and `X-CSRF-Token` required; no body or query; `:id` is a MongoDB ObjectId.
- **Validation/authorization:** Delete filter includes `_id` and session-derived `userId`; malformed ID is rejected before querying.
- **Success:** 204 with empty body.
- **Errors:** 400 `VALIDATION_ERROR`; 401 `UNAUTHENTICATED`; 403 `CSRF_INVALID`; 404 `TASK_NOT_FOUND` for missing or other-user task.
- **Empty response example:** No JSON body.

All API error examples use the common format. For example: `400 { "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid request", "fields": { "dueDate": "Use a valid calendar date" } } }`; `401 { "success": false, "error": { "code": "UNAUTHENTICATED", "message": "Authentication required" } }`.
