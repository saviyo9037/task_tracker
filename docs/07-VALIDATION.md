# 07 — Validation Contract

Frontend validation gives immediate feedback; backend Zod is authoritative and rejects unknown request keys; Mongoose protects persisted fields. The shared `taskSchema` is used by the browser and API. Registration confirmation is frontend-only and is removed before the API request. Passwords are never trimmed; only bcrypt hashes are stored. A due date is a calendar date, not an instant, so no timezone conversion is performed and overdue dates are allowed.

| Field | Type | Rules | Error message | Validation layer |
|---|---|---|---|---|
| `name` | string | Required, trim, 2–50 characters | Name must be 2–50 characters | Frontend Zod, backend Zod, Mongoose trim/min/max |
| `email` | string | Required, valid, trim/lowercase, max 254, unique | Enter a valid unused email | Frontend and backend Zod format/length; Mongoose lowercase/trim/max/unique; duplicate maps to 409 |
| `password` | string | Required, 8–72 UTF-8 bytes, never trim | Password must be 8–72 UTF-8 bytes | Frontend and backend Zod; DB stores only required `passwordHash` |
| `confirmPassword` | string | Required in registration form; equals password | Passwords must match | Frontend Zod only; stripped before API request |
| `title` | string | Required, trim, 3–100, not whitespace-only | Title must be 3–100 characters | Frontend/backend Zod; Mongoose trim/min/max/required |
| `description` | string | Optional, max 1000 characters; empty defaults to `""` | Description cannot exceed 1000 characters | Frontend/backend Zod; Mongoose default/max |
| `status` | enum | `Pending`, `In Progress`, `Completed` | Choose a valid status | Frontend/backend Zod enum; Mongoose enum/default |
| `priority` | enum | `Low`, `Medium`, `High` | Choose a valid priority | Frontend/backend Zod enum; Mongoose enum/default |
| `dueDate` | string | Required valid `YYYY-MM-DD` calendar date; past allowed | Use a valid calendar date | Frontend/backend Zod calendar validation; Mongoose custom calendar validator |
| `id` | MongoDB ObjectId | Valid ID shape before lookup | Invalid task ID | Backend route/controller: 400 `VALIDATION_ERROR` with `fields.id` |
| `search` | string | Optional, trim, max 100 | Search is too long | Backend Zod query schema |
| `page` | integer | Positive integer; default 1 | Enter a positive integer | Backend Zod query schema |
| `limit` | integer | 1–50; default 10 | Invalid pagination | Backend Zod query schema |
| Unknown body/query key | — | Reject; never accept client `userId` | Invalid request | Frontend form schema where applicable; strict backend Zod |

Whitespace-only names/titles fail after trim. Duplicate email is mapped to a generic 409 response without exposing database index details. Task IDs that are valid but not owned return the same 404 as missing records. All user-facing validation messages should remain concise and identify the affected field.
