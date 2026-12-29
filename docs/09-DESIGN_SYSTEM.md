# 09 — Design System

## Direction and tokens

The implemented dashboard uses the user-approved charcoal, white, and lime direction. Surfaces are opaque so task text stays readable; the detail modal may use restrained background blur. Keep one accent and avoid glass effects on dense table content.

| Token             | Value     | Use                                    |
| ----------------- | --------- | -------------------------------------- |
| Background        | `#090909` | App canvas                             |
| Surface           | `#111111` | Task panel                             |
| Raised surface    | `#191919` | Auth and modal cards                   |
| Surface hover     | `#232323` | Inputs and interactive card surfaces   |
| Primary text      | `#FAFAFA` | Headings and core content              |
| Secondary text    | `#B8B8B8` | Supporting text, dates and hints       |
| Border            | `#303030` | Dividers and outlines                  |
| Primary accent    | `#B8F400` | Primary action, active nav, completion |
| Danger            | `#DC2626` | Destructive action and errors          |
| In Progress badge | `#652398` | Status, with visible text label        |
| Completed badge   | `#293710` | Status, with visible text label        |

The design source is `client/src/night.css`; earlier light-theme values in the planning brief are superseded by the later user-selected dark lime design.

## Type and spacing

Use Inter when available, then Segoe UI and system sans-serif. Body 14–16px, secondary 12–14px, card heading 18–20px, page heading 28–36px. Weights 400/500/600/700; body line-height 1.5, headings 1.15–1.3. Use a 4px spacing scale: 4, 8, 12, 16, 20, 24, 32, 48. Keep 24–32px page gutters on desktop and 16px on small screens.

## Component rules

- **Buttons:** Primary lime with dark text; secondary charcoal with light border; danger dark red. Minimum 40px height; disabled state lowers contrast while retaining legible text.
- **Reusable UI:** `FormField` owns label/error markup; `DialogShell` owns shared form/confirmation dialog framing and focus behavior; `FilterControl` receives option data and supports dropdown/chip variants; `TaskMetadata` shares status, priority and due-date display across list/details.
- **Inputs/selects:** Dark raised surface, 1px border, 12px desktop radius or pill toolbar controls, clear labels, inline error below. Filter menus use in-page custom dropdowns with lime selected states; avoid native option popups for status/priority. Minimum 44px touch target.
- **Cards/panels:** Opaque charcoal, 1px border, 16–24px radius, restrained shadow; summary card is a filter button with `aria-pressed` state.
- **Task table:** Compact dark header, clear row dividers, title and description hierarchy, hover state, row action buttons. At the mobile breakpoint, rows wrap as task cards and actions remain full-width reachable.
- **Dialogs:** Dark raised surface, centered with dim backdrop; small screens use available viewport width and scroll internally. Trap and restore focus; Escape closes only when no save/delete is running.
- **Badges/priorities:** Include visible words; pair hue with label and distinct shape/background. Never communicate state by color alone.
- **Icons/tooltips:** Lucide icons, 16–20px. Icon-only buttons need an accessible name; tooltips supplement rather than replace labels.
- **Toasts/errors:** Inline form/API errors are the current feedback pattern; keep errors near the affected control and announce them. A toast library is outside the MVP dependency set.
- **Loading/empty:** Skeleton geometry should match cards/table rows. Empty view explains whether there are no tasks or no filter matches and offers an action where useful.

## Interaction and responsive states

Hover darkens or outlines; focus uses a visible 2px outline (`#9BADFF`) with offset; disabled controls retain readable labels and cannot submit; loading uses a skeleton or concise progress text. Breakpoints are 540px (compact), 800px (mobile/table layout), and 1080px (desktop sidebar). Verify at 375px and 1280px before release.

Meet WCAG AA contrast for text, label all fields, preserve keyboard order, use `aria-invalid` and live error text, provide modal focus management, honor reduced-motion preferences, and keep touch targets around 44px. Do not use color as the only distinction.
