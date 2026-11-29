# Design tokens

Source: `packages/ui/src/tokens.ts` and `packages/ui/src/theme.css` (Tailwind v4 `@theme`).

| Token | Value | Use |
|---|---|---|
| obsidian | `#0B0B0D` | App background |
| graphite | `#1A1A1D` | Panels |
| graphite-2 | `#2A2B30` | Borders, recommendation outlines |
| steel | `#6B7280` | Secondary text |
| cyan | `#00E5FF` | Live, confirmed, locked state only |
| bone | `#E6E7EA` | Primary text; pending-selection outline |

State styles (`apps/web/app/globals.css`): `.is-locked` cyan border + lock; `.is-pending` light outline; `.is-recommended` dashed steel outline (graphite family).
