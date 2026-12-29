# 11 — Wireframes

ASCII sketches use the dark canvas (`#090909`), opaque charcoal surfaces, white text and lime primary actions. They show hierarchy and responsive behavior rather than exact pixel dimensions.

## Desktop login

```text
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│                   ┌──────────────────────────┐                 │
│                   │  ◉ TaskFlow              │                 │
│                   │  Welcome back            │                 │
│                   │  Sign in to manage tasks │                 │
│                   │  Email                   │                 │
│                   │  [____________________]  │                 │
│                   │  Password                │                 │
│                   │  [____________________]  │                 │
│                   │  [       Sign in       ]  │                 │
│                   │  New? Create an account  │                 │
│                   └──────────────────────────┘                 │
└────────────────────────────────────────────────────────────────┘
```

## Mobile login

```text
┌──────────────────────────┐
│                          │
│  ┌────────────────────┐  │
│  │ ◉ TaskFlow         │  │
│  │ Welcome back       │  │
│  │ Sign in to tasks   │  │
│  │ Email              │  │
│  │ [________________] │  │
│  │ Password           │  │
│  │ [________________] │  │
│  │ [    Sign in    ]  │  │
│  │ Create an account  │  │
│  └────────────────────┘  │
└──────────────────────────┘
```

## Desktop registration

```text
┌────────────────────────────────────────────────────────────────┐
│                   ┌──────────────────────────┐                 │
│                   │  ◉ TaskFlow              │                 │
│                   │  Create your account     │                 │
│                   │  Name                    │                 │
│                   │  [____________________]  │                 │
│                   │  Email                   │                 │
│                   │  [____________________]  │                 │
│                   │  Password                │                 │
│                   │  [____________________]  │                 │
│                   │  Confirm password        │                 │
│                   │  [____________________]  │                 │
│                   │  [    Create account   ]  │                 │
│                   │  Already registered? Sign in                │
│                   └──────────────────────────┘                 │
└────────────────────────────────────────────────────────────────┘
```

## Mobile registration

```text
┌──────────────────────────┐
│ ◉ TaskFlow               │
│ Create your account      │
│ Name                     │
│ [______________________] │
│ Email                    │
│ [______________________] │
│ Password                 │
│ [______________________] │
│ Confirm password         │
│ [______________________] │
│ [    Create account    ] │
│ Already registered?      │
│ Sign in                  │
└──────────────────────────┘
```

## Desktop dashboard

```text
┌──────────────────┬─────────────────────────────────────────────┐
│ ◉ TaskFlow       │  Monday, December 29         [ + Add task ] │
│                  │  My tasks                                   │
│ WORKSPACE        │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌────┐ │
│ ▸ My tasks       │  │ All  10 │ │ Pending │ │ In prog │ │Done│ │
│ STATUS           │  └─────────┘ └─────────┘ └─────────┘ └────┘ │
│ ○ Pending     4  │  Overall progress ━━━━━━━━━━━━━ 40%         │
│ ◷ In Progress 3  │  ┌────────────────────────────────────────┐ │
│ ✓ Completed   3  │  │ [Search...] [Status⌄][Priority⌄][Sort⌄]│ │
│                  │  ├────────────────────────────────────────┤ │
│                  │  │ TASK          STATUS   PRIORITY DUE     │ │
│                  │  │ Plan demo     Pending  High     Dec 31  │ │
│                  │  │ Review API    In prog  Medium   Jan 02  │ │
│                  │  │ [Edit] [Delete]        [more rows...]   │ │
│                  │  └────────────────────────────────────────┘ │
│                  │  Name / email                     [Log out]│
└──────────────────┴─────────────────────────────────────────────┘
```

## Mobile dashboard

```text
┌───────────────────────────────┐
│ [☰] ◉ TaskFlow       [ + Add ]│
│ Monday, December 29           │
│ My tasks                      │
│ ┌────────────┐ ┌─────────────┐│
│ │ All   10   │ │ Pending  4  ││
│ └────────────┘ └─────────────┘│
│ ┌────────────┐ ┌─────────────┐│
│ │ Progress 3 │ │ Completed 3 ││
│ └────────────┘ └─────────────┘│
│ [Search tasks...............] │
│ [Status⌄] [Priority⌄] [Sort⌄]│
│ ┌───────────────────────────┐ │
│ │ Plan demo         [Pending]│ │
│ │ Review the requirements   │ │
│ │ High  •  Due Dec 31       │ │
│ │ [Edit]            [Delete]│ │
│ └───────────────────────────┘ │
│       [loading more rows…]    │
└───────────────────────────────┘
```

At the mobile breakpoint, the sidebar is a modal drawer, filters wrap, and table cells stack into cards. Infinite loading appends rows as the list scrolls; it does not show page buttons.

## Add task modal

```text
┌────────────────────────────────────┐
│ Add task                       [×] │
│ Title                              │
│ [________________________________] │
│ Description                        │
│ [________________________________] │
│ [Status⌄]          [Priority⌄]    │
│ Due date                           │
│ [YYYY-MM-DD______________________] │
│                       [Cancel][Save]│
└────────────────────────────────────┘
```

## Edit task modal

```text
┌────────────────────────────────────┐
│ Edit task                      [×] │
│ Title     [Existing task title___] │
│ Description [Existing details___]  │
│ [In Progress⌄]    [High⌄]          │
│ Due date  [2026-12-31____________] │
│                       [Cancel][Save]│
└────────────────────────────────────┘
```

## Delete confirmation

```text
┌──────────────────────────────────┐
│ Delete task?                     │
│ “Plan demo” cannot be recovered. │
│                      [Cancel][Delete]│
└──────────────────────────────────┘
```

## Empty dashboard

```text
┌────────────────────────────────────┐
│ [Search...] [Status⌄][Priority⌄]  │
│                                    │
│            No tasks found          │
│   Create a task or adjust filters. │
│             [Create task]          │
└────────────────────────────────────┘
```

## Loading state

```text
My tasks                  [Add task]
[██████] [██████] [██████] [██████]
[Search skeleton] [filter] [filter]
┌──────────────────────────────────┐
│ [row skeleton                  ] │
│ [row skeleton                  ] │
│ [row skeleton                  ] │
└──────────────────────────────────┘
```

## Error state

```text
┌──────────────────────────────────┐
│ Could not load tasks.            │
│ Check your connection and retry. │
│              [Retry]             │
└──────────────────────────────────┘
```

Modals stay within the viewport, scroll internally on short screens, place initial focus inside, keep Tab within the dialog, and restore focus to the control that opened them.

## Task detail preview modal

```text
┌────────────────────────────────────────┐
│ Task details                      [×] │
│ ┌────────────────────────────────────┐ │
│ │ Plan demo                          │ │
│ │ Status       [In Progress]         │ │
│ │ Priority     [High]                │ │
│ │ Due date     Dec 31                │ │
│ │ Description                        │ │
│ │ Review requirements and prepare…   │ │
│ │ [Edit task]               [Delete] │ │
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
```
