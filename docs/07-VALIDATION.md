# 07 — Validation

Frontend Zod + React Hook Form gives immediate accessible feedback; backend Zod is authoritative and rejects unknown keys; Mongoose enforces persistence invariants. Normalize email lowercase, never trim passwords, and store date-only strings to avoid timezone shifts. Password max is 72 UTF-8 bytes for bcrypt.

| Field | Type | Rules | Error message | Layer |
|---|---|---|---|---|
| name | string | required, trim, 2–50 | Name must be 2–50 characters | all |
| email | string | required, valid, lowercase, ≤254, unique | Enter a valid unused email | all/backend unique |
| password | string | required, 8–72 bytes, no auto-trim | Password must be 8–72 bytes | front/back |
| confirmPassword | string | matches password | Passwords must match | frontend |
| title | string | trim, 3–100, nonblank | Title must be 3–100 characters | all |
| description | string | optional, ≤1000 | Description is too long | all |
| status | enum | Pending/In Progress/Completed | Choose a valid status | all |
| priority | enum | Low/Medium/High | Choose a valid priority | all |
| dueDate | string | valid `YYYY-MM-DD`, required | Use a valid calendar date | all |
| id | ObjectId | valid Mongo ObjectId | Invalid task ID | backend |
| search | string | trim, ≤100 | Search is too long | backend |
| page/limit | integer | page ≥1; limit 1–50 | Invalid pagination | backend |

Whitespace-only values fail after trim (except passwords). Unknown body/query keys fail. Duplicate email maps Mongo error to 409, never leaks index detail. Date interpretation is calendar-only in user locale; no timezone conversion.
