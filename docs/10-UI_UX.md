# 10 — UI/UX Specification

## Auth pages
Centered surface with brand, name/email/password fields, submit, link to alternate auth, and concise error region. Submit disables during request; field errors appear on blur/submit; mobile uses full-width padding and keyboard-friendly fields. Announce errors and never reveal whether an email exists on login.

## Dashboard
Header: logo, user menu/logout. Main: heading/add button, four summary cards (total, Pending, In Progress, Completed), search, status/priority filters, due-date sort, task list, pagination. Query changes reset page to 1. Loading uses skeletons; errors include retry; empty results distinguish no tasks from no matches. Mobile stacks controls/cards and turns rows into cards; actions remain reachable.

## Task dialogs
Add/edit modal has title, description, status, priority, due date, cancel/save. Edit pre-fills and disables save while mutating. Delete dialog names task, destructive confirmation, cancel, focus trap. Invalid fields are linked by `aria-describedby`; success toast and query invalidation follow mutation.

## Session and accessibility
Profile menu exposes logout; logout clears local user and routes to login. A 401 clears session, shows “Session expired”, and routes without retry loops. Use semantic headings, labels, keyboard dialogs, focus restoration, live status, and mobile responsive behavior in every screen.
