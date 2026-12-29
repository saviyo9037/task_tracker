# 11 — Wireframes

ASCII is schematic; spacing follows the design tokens.

## Desktop login / mobile login
```text
[TaskFlow]                         [TaskFlow]
        [ Welcome back ]                    [ Welcome back ]
        [ email       ]                    [ email           ]
        [ password    ]                    [ password        ]
        [ Sign in    ]                     [ Sign in         ]
        Create account                     Create account
```

## Desktop registration / mobile registration
```text
[TaskFlow]  [ Create account ]          [TaskFlow]
             [ name ]                    [ name       ]
             [ email]                    [ email      ]
             [ password ]                 [ password   ]
             [ confirm  ]                 [ confirm    ]
             [ Register ]                 [ Register   ]
```

## Desktop dashboard
```text
Header: [TaskFlow]                         [User v]
Main:   My tasks                         [+ Add task]
        [Total] [Pending] [In Progress] [Completed]
        [ Search................ ] [Status v][Priority v][Due v]
        ----------------------------------------------------
        | title | status | priority | due date | actions |
        ----------------------------------------------------
        [Previous] 1 2 [Next]
```

## Mobile dashboard
```text
[☰ TaskFlow] [avatar]
My tasks                 [+]
[Total][Pending]
[In Progress][Done]
[ Search................ ]
[Status v] [Priority v]
[Task card: title/status/due/actions]
[pagination]
```

## Dialogs and states
```text
Add/Edit:  [X] Task  [Title] [Description] [Status][Priority] [Due date] [Cancel][Save]
Delete:    Delete “Task”? This cannot be undone. [Cancel][Delete]
Empty:     No tasks yet / [Create your first task]
Loading:   heading skeleton | four card skeletons | row skeletons
Error:     Could not load tasks. [Retry]
```
Desktop modal is centered; mobile modal is near-full-screen. Focus starts on heading/first field and returns to trigger.
