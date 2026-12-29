# 06 — API Contract

Base path `/api`; JSON requests use `Content-Type: application/json`; cookie auth is automatic. Success: `{ "success": true, "data": ... , "meta": ... }`. Error: `{ "success": false, "error": { "code":"VALIDATION_ERROR", "message":"...", "fields": {"title":"..."} } }`.

## Endpoint catalog

| Method/path | Auth | Body/query | Success | Errors |
|---|---|---|---|---|
| POST `/auth/register` | No | `{name,email,password,confirmPassword}` | 201 user, cookie | 400,409 |
| POST `/auth/login` | No | `{email,password}` | 200 user, cookie | 400,401 |
| POST `/auth/logout` | No/idempotent | none | 204 | 204 |
| GET `/auth/me` | Yes | none | 200 user | 401 |
| GET `/tasks` | Yes | `search,status,priority,sort,page,limit` | 200 task array + pagination | 400,401 |
| POST `/tasks` | Yes | task fields | 201 task | 400,401 |
| GET `/tasks/summary` | Yes | optional status/priority | 200 `{counts,total}` | 400,401 |
| GET `/tasks/:id` | Yes | none | 200 task | 400,401,404 |
| PUT `/tasks/:id` | Yes | allowed task fields | 200 task | 400,401,404 |
| DELETE `/tasks/:id` | Yes | none | 204 | 400,401,404 |

## Detail contract
Register/login accept JSON and set `taskflow_token` HttpOnly cookie; password is never returned. Task create/update accept `{title,description,status,priority,dueDate}`; update is full replacement of allowed fields. `sort` is `dueDateAsc|dueDateDesc|createdDesc` (default `dueDateAsc`), `page` positive default 1, `limit` 1–50 default 10, `search` max 100, enums exact. Unknown fields are rejected. All task routes constrain by authenticated user; `/summary` uses the same filters.

Example task response: `{"success":true,"data":{"_id":"...","title":"Plan demo","description":"","status":"Pending","priority":"High","dueDate":"2026-12-31"}}`. List meta: `{"page":1,"limit":10,"total":1,"totalPages":1}`. Validation example: `400 {"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request","fields":{"dueDate":"Use YYYY-MM-DD"}}}`. Unauthorized: `401 {"success":false,"error":{"code":"UNAUTHENTICATED","message":"Authentication required"}}`. Not found/other owner: `404 ... TASK_NOT_FOUND`.

Headers: request `Content-Type` for JSON; response `Content-Type: application/json`; browser requests use credentials. No user ID is accepted for ownership.
