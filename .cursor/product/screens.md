# Screen contracts

## App shell (all routes)

- Top app bar: Journey Folder + trip title + quiet status
- Bottom tab bar: **Досье** | **Обзор** (primary app navigation)
- Design tokens: `src/ui/design/tokens.ts` + CSS `:root`
- Controls: `.btn` ink outline (readable), `.btn.primary` accent fill - no washed ghost

## Dossier `/`

Job: master edits the trip as a folder of sections.

- Page head: trip title → menu → dates · save error actions
- Sticky: chip anchors under app bar (Сегодня, Открыто N, Маршрут, cities, Ещё)
- Сегодня / timeline rows navigate or expand source cards; not separately editable
- Inline expand in list; after Готово keep `expanded` id
- Phone (`mode-view`): hide `.edit-only`

## Glance `/glance` + partner HTML

Job: same visual template; data origin differs (live local vs frozen file).

- Mark + trip title + snapshot/live meta
- One hero card: next transport, then destination stay + selectable address
- Snapshot copy: «Следующий переезд по снимку» (no «сегодня» / relative days)
- File: inline CSS, no JS, no copy button
- Web glance may show Копировать

## Out of band

Backup / clone / import / demo live in trip menu, not the chip strip.
