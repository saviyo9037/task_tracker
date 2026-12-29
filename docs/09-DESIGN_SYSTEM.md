# 09 — Design System

Light minimal SaaS UI. Tokens: primary `#4F46E5`, background `#F8FAFC`, surface `#FFFFFF`, text `#0F172A`, muted `#64748B`, border `#E2E8F0`, success `#16A34A`, warning `#D97706`, danger `#DC2626`. Inter: 12/16px body, 14/20 secondary, 18/28 card heading, 24/32 page heading, 30/36 hero; weights 400/500/600/700.

Spacing uses 4px units (4,8,12,16,24,32,48). Radius: 6 inputs, 10 cards, 12 modal. Shadows: subtle card and modal elevation. Buttons have primary/secondary/danger, 40px minimum height, visible focus ring, hover/disabled states. Inputs/selects share label, hint/error, 44px target. Cards contain summary and task rows. Badges use text plus color, never color alone. Icons are Lucide with accessible labels/tooltips.

Skeletons match content dimensions; empty states explain and offer Add task; errors offer retry. Breakpoints: mobile <640, tablet 640–1023, desktop ≥1024. Maintain 4.5:1 text contrast, keyboard order, focus visibility, labels, dialog focus trap/escape, live regions for errors/toasts, touch targets ≥44px, and reduced-motion support.
