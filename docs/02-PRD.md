# 02 — Product Requirements

## Product overview and problem
TaskFlow gives an individual a focused, secure place to capture and prioritize work. The problem is fragmented task tracking without ownership, filtering, or useful progress visibility.

## Objectives and users
Deliver a reliable assessment-ready MVP for individual authenticated users: fast task retrieval, safe ownership, clear validation, and a polished mobile-first dashboard.

## User stories
- As a new user, I can register with a name, email, and password.
- As a user, I can log in/out and see my session state.
- As a user, I can create, edit, view, and delete my tasks.
- As a user, I can find tasks by title, filter status/priority, sort due date, and paginate.
- As a user, I can see counts by status and recover from errors.

## Journeys
Register → dashboard → add task → filter/sort → edit → confirm delete → logout. Returning user: login → dashboard; expired session → message → login.

## Feature specification and business rules
Tasks require title, status, priority, and due date; description is optional. Status is `Pending | In Progress | Completed`; priority is `Low | Medium | High`. Due dates may be overdue. Ownership comes only from authenticated identity, never request input. Deletion requires confirmation.

## MVP and success criteria
MVP is all company requirements, with no out-of-scope features. Success means a reviewer can complete the primary journey on desktop and mobile, API tests cover security/query behavior, and setup takes under 15 minutes with documented prerequisites.

## Edge cases
Duplicate email, whitespace-only values, invalid ObjectId, stale edit, empty search results, page beyond final page, expired cookie, network failure, overdue date, and cross-user ID access must produce safe, understandable outcomes.
