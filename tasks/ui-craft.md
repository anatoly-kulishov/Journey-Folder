# UI craft (folder, not dashboard)

## North star

Путевая папка: мягкий серо-зелёный фон, белые карточки, плотная типографика, без обложек и дашборд-сетки.

**Sacred loop (мастер):** открыл → нашёл строку → раскрыл на месте → Готово → остался там же.  
**Sacred loop (партнёр):** открыл снимок → время и адрес на первом экране → без приложения.

Если эти два цикла слабы, не добавлять «Ещё»-фичи.

## Visual contract

| Role | Color | Where |
|------|-------|-------|
| Brand | `#285A46` | Готово, active chip/tab, links, theme / icon |
| Background | `#EBEFEC` | Dossier + glance page |
| Cards | `#FFFFFF` | Tasks, legs, stays; partner hero stays white |
| Ink | `#182620` | Titles, departure time, address |
| Muted | `#52635A` | Dates, captions, snapshot meta |
| Danger | red + label | «Просрочено», «Не сохранено» only |

Green = actions and navigation, not whole sections. Partner hero: size/weight hierarchy, not a tinted plate. White card on mint is weak alone - interactive controls need ink/brand edge (≈ WCAG 4.5:1+ for muted on bg; white on pine ≈ 8:1).

Also: app bar + tabs Досье/Обзор; radius 12; column 560/680; type 24/20/16/13; touch ≥44.

## From Repdraft (keep)

1. One primary action per cluster; quiet secondary.
2. Persist on **Готово**, draft in UI, honest «Не сохранено».
3. Bottom sheet for partner preview / confirm - not centered modal soup.
4. Sticky chrome is minimal (chips only); never cover heading/focus.
5. Status in words, not color alone.
6. Address wraps; never ellipsis-truncate places a partner must read.
7. `prefers-reduced-motion` respected.

## Reject

- Purple / glow / glass / hero images / stat strips
- Two independent road lists («Дорога» + «Маршрут»)
- Edit chrome on phone view mode
- Copying Repdraft violet / FX / Inter marketing look

## Reference screens (ship bar)

1. **Glance @ 390px:** next leg time + destination address above the fold.
2. **Dossier @ laptop:** route row expanded, time field, Готово returns to same row.
