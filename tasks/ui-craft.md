# UI craft (Journey Folder)

## North star

Путевая папка: мягкий серо-зелёный фон, белые карточки, плотная типографика, без обложек и дашборд-сетки.

**Sacred loop (мастер):** открыл → нашёл строку → раскрыл на месте → Готово → остался там же.
**Sacred loop (партнёр):** открыл снимок → время и адрес на первом экране → без приложения.

## Adopt from Repdraft first (не вырезать)

Порядок: сначала перенять практики оболочки, потом уже чистить gym-CSS.

| Слой | Что берём |
|------|-----------|
| UI kit | `AppButton`, `AppPanel`, `AppInput`, `App*` + `ui/button|card|sheet|…` |
| Шрифт | Inter Variable (latin + cyrillic) через `fonts.css` / `--font-body` |
| Shell | mobile tabbar + desktop sidebar, safe-area, glass pill, vv-keyboard |
| Sheets | `BottomSheet`, `ConfirmSheet`, `lockBackgroundScroll` |
| Settings | `ProfileSettingsSection` + `ProfileSettingsRow` (хаб профиля) |
| Tokens | цвета/spacing/48px из `tokens.ts` → `build:tokens`; light folder palette |
| Controls | `.btn-*`, `.panel`, focus ring, touch ≥48 |

Dead gym CSS (`live`, `catalog`, …) можно удалить позже. Kit и settings - база продукта.

## Visual contract

| Role | Color | Where |
|------|-------|-------|
| Brand | `#285A46` | CTA, active tab, links, logo plate |
| Background | `#EBEFEC` | App shell |
| Cards | `#FFFFFF` / glass panel | Settings groups, dossier cards |
| Ink | `#182620` | Titles, body |
| Muted | `#52635A` | Captions, values |
| Danger | `#8A1F1F` | Destructive rows only |

Green = actions and navigation, not whole sections. One primary CTA per cluster.

## Practices

1. One primary action per cluster; quiet secondary.
2. Persist on **Готово**, draft in UI, honest «Не сохранено».
3. Loading = `AppLoader` (brand mark + ring), not plain «Загрузка…». Skeletons later when layout settles.
4. Bottom sheet for confirm / partner preview - not centered modal soup.
5. Sticky chrome is minimal; never cover heading/focus.
6. Status in words, not color alone.
7. Address wraps; never ellipsis-truncate places a partner must read.
8. `prefers-reduced-motion` / `prefers-reduced-transparency` respected.
9. Profile hub = grouped rows with chevron, not ad-hoc lists.

## Reject

- Purple / glow marketing FX from gym Repdraft
- Two independent road lists
- Edit chrome on phone view mode for partner glance

## Reference screens

1. **Glance @ 390px:** next leg time + destination address above the fold.
2. **Dossier @ laptop:** route row expanded; sidebar visible.
3. **Profile:** settings hub sections, ConfirmSheet on reset.
