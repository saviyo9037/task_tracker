# 16 — Git Workflow

Use `main` as protected submission branch and short feature branches (`feat/auth`, `fix/query`). Conventional commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`. Commit at contract completion, backend vertical slice, frontend vertical slice, tests, and final review; each commit should be runnable or clearly scoped.

PRs require summary, screenshots/API evidence where relevant, tests run, risk, and checklist. `.gitignore` must exclude `.env*` except `.env.example`, node_modules, builds, logs, coverage, and OS/editor files. Scan for secrets before push. Submission requires public repo, meaningful history, README, setup/API docs, limitations, sample data only, and clean status.
