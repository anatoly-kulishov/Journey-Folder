---
name: responsive-testing
description: >-
  Visual QA and mobile ergonomics for Journey Folder. Use when changing UI/layout,
  bottom bars, dossier rows, glance hero, or keyboard-heavy inputs. Opens pages
  via browser MCP at 375px and 390px, screenshots, checks action visibility.
---

# Visual QA & Mobile Ergonomics

Journey Folder is **mobile/PWA first**. Layout changes must survive real phone viewports.

## Viewports

| Device | Width | Height | Use |
|--------|-------|--------|-----|
| iPhone SE | 375 | 667 | Minimum supported width |
| iPhone 13-15 | 390 | 844 | Default phone band |
| iPad portrait | 768 | 1024 | Spot-check |
| Desktop | 1280 | 900 | Sidebar shell |

## Routes to test (priority)

1. `/` - Досье, expand row, chips
2. `/glance` - next leg time + address above the fold
3. `/profile` - settings hub, ConfirmSheet

## Checks

- Primary CTA visible without covering title
- Tabbar / safe-area clearance
- Address wraps; no ellipsis on partner-critical text
- `prefers-reduced-motion` does not break layout
