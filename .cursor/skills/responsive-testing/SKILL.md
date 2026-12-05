---
name: responsive-testing
description: >-
  Visual QA for Journey Folder. Use when changing UI/layout, sticky chips,
  glance hero, or inline expand editors. Check 390px and 375px plus laptop editor.
---

# Visual QA (Journey Folder)

Folder-first, not dashboard. Mobile partner glance and laptop expand are the bar.

## Viewports

| Device | Width | Height | Use |
|--------|-------|--------|-----|
| iPhone SE | 375 | 667 | Minimum |
| iPhone 13-15 | 390 | 844 | Default phone / glance |
| Laptop editor | 1280 | 800 | Inline expand + chips |

## Routes

1. `/` - dossier with demo trip; expand a route transport
2. `/glance/` - hero time + address above the fold

## Algorithm

1. `npm run dev` (or serve `out`).
2. For 375 and 390 on `/glance/`: screenshot; confirm next leg time and destination address visible without scroll.
3. For 1280 on `/`: load demo, open Маршрут transport, change time, Готово - row still expanded / in view.
4. At 390 on `/`: confirm `.edit-only` hidden (`mode-view`).
5. Chip jump: sticky chips must not cover section title or focus ring.

## Report

```markdown
## Responsive QA

| Route | 375 | 390 | 1280 | Issues |
|-------|-----|-----|------|--------|
| /glance | | | - | |
| / | | | | |
```
