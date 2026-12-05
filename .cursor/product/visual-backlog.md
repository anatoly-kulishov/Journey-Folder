# Visual backlog

Living list. Plan files stay untouched; findings land here.

## Pass 2026-12-05 (craft from Repdraft process)

Target: glance @ 390 + dossier expanded transport.

Done in this pass:

- [x] `.cursor` craft map (INDEX, ui-craft, screens, responsive-testing, `.cursorrules`)
- [x] Spacing / type tokens tightened in `globals.css`
- [x] Glance header simplified (folder mark + title, no competing sticky chrome)
- [x] Hero denser: time 20px, address selectable, first-screen bias
- [x] Route / today / open / stay `.line-block.is-open` + expand plate
- [x] Transport editor shows destination stay address when known
- [x] Sticky chips only on dossier (`chips-sticky`); glance chips scroll away
- [x] Menu panel: border-first (lighter shadow)

### Responsive QA (browser, 2026-12-05)

| Route | 390 | 1280 | Issues |
|-------|-----|------|--------|
| /glance | pass - time + address + copy above fold | - | viewport ~375 CSS wide in tool; address y≈313 < 844 |
| / | phone hides create (mode-view) | pass - expand shows address + time + Готово | route board still lists cities then leg (domain order, not craft) |

### Pass 2026-12-05d (palette lock)

- [x] Brand `#285A46`, bg `#EBEFEC`, muted `#52635A`, ink `#182620`
- [x] Active chip/tab + links use brand (not ink fill)
- [x] Partner HTML hero stays white; tokens + manifest theme aligned

### Pass 2026-12-05c (real app shell)

- [x] App bar + bottom tabs Досье / Обзор (like Repdraft chrome, folder palette)
- [x] Removed washed `Просмотр ↗` ghost; screen switch is the tab bar
- [x] `.btn` = ink outline; `.btn.primary` = accent; ghost alias no longer transparent
- [x] Tokens file `src/ui/design/tokens.ts`

### Pass 2026-12-05b (nav + color hierarchy)

- [x] Chips = quiet anchors (muted text / ink active), not green pills
- [x] Accent reserved for primary CTA + focus; links/ghost buttons ink-first
- [x] Full-bleed sticky chip rail; scrollToSection clears bar
- [x] Route board: city → inbound leg → next city
- [x] Open row: white + accent rail instead of muddy green wash
- [x] «Жильё · город» (no broken locative)

Open / next:

- [ ] Real iPhone: sticky chips vs focus after chip jump
- [ ] Partner HTML visual parity vs PartnerGlance (CSS in snapshot file)
- [ ] Empty state density once fixture copy settles
- [ ] Optional: bump primary CTA hits to 48px if field iPhone misses 44
- [ ] Chip rail scrolls active chip into view horizontally on long trips

## Fail criteria (from responsive-testing)

- Next leg time/address below fold at 390×844
- Expanded editor jumps scroll so Готово loses the row
- Horizontal overflow at 375
- Edit buttons visible in `mode-view`
