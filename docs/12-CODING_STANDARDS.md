# 12 — Coding Standards

Use ES modules, async/await, semicolons only if formatter decides, and ESLint/Prettier defaults committed to the repo. Components/hooks use PascalCase/camelCase; files use kebab-case except component names; constants use descriptive camelCase. Keep feature code close to its UI and avoid speculative abstractions.

Frontend: presentational components receive props; hooks own query/form behavior; API functions are centralized; no direct fetch in JSX. Backend: routes are thin, controllers translate HTTP, services hold reusable logic, middleware handles cross-cutting concerns, errors go to one mapper. Validate at the boundary and use least-privilege projections.

Accessibility is part of done: labels, keyboard flow, focus, contrast, semantic HTML, responsive layouts. PR checklist: contract alignment, ownership check, validation, loading/error/empty states, tests, no secrets, lint/format, docs/status updated. Definition of Done: acceptance criteria verified, tests run and recorded, reviewer approval, no known blocking defect.
