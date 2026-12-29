# 05 — Database

## Collections
`users`: `_id:ObjectId`, `name:String` required 2–50 trimmed, `email:String` required lowercase unique max 254, `passwordHash:String` required/select false, timestamps. `tasks`: `_id:ObjectId`, `userId:ObjectId` required ref User, `title:String` required 3–100 trimmed, `description:String` optional max 1000, `status:String` enum/default `Pending`, `priority:String` enum/default `Medium`, `dueDate:String` required ISO `YYYY-MM-DD`, timestamps.

## Indexes and queries
Unique `{email:1}`. Primary query index `{userId:1,dueDate:1}` supports ownership plus due-date sort; add `{userId:1,status:1,dueDate:1}` only if profiling shows value. Title search uses anchored/escaped case-insensitive regex within the owner scope for MVP; avoid unbounded input. Pagination uses `skip/limit` with deterministic `_id` tie-break. Do not index every field.

## Aggregation
`$match:{userId}` then optional status/priority filters, `$group:{_id:"$status",count:{$sum:1}}`, normalize missing statuses in service to all three values, and return totals. Summary must never aggregate across users.

## Ownership
Every task lookup is `{_id, userId:req.user.id}`. Client-supplied user IDs are ignored. A valid ID belonging to another user returns the same 404 shape as missing.

## Samples
```json
{"name":"Asha Rao","email":"asha@example.com","passwordHash":"<never commit>","createdAt":"..."}
{"userId":"<ObjectId>","title":"Submit assessment","description":"Review API contract","status":"In Progress","priority":"High","dueDate":"2026-12-31"}
```

```mermaid
erDiagram
 USER ||--o{ TASK : owns
 USER { ObjectId _id string name string email string passwordHash }
 TASK { ObjectId _id ObjectId userId string title string description string status string priority string dueDate }
```
