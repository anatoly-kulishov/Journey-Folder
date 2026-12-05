# Stack lock (MVP)

## Keep Next.js static export

Prototype already ships with `output: "export"`. Two client screens (`/`, `/glance`), local TripFile, and a separate partner HTML file do not need SSR or API routes. **Do not rewrite to Vite** for this MVP.

SPA note: `trailingSlash: true` + Cloudflare `_headers` / Pages fallback so `/glance/` opens directly.

## Fixed choices

| Layer | Choice |
|---|---|
| App | Next 15 App Router, React, TypeScript strict, plain CSS |
| State / storage | Domain commands + `TripStore` (localStorage). Persist on **Готово**, not on every keystroke. Save outside reducers; keep draft + show «Не сохранено» on failure |
| File format | TripFile `version: 1`. Zod envelope + nested `validateTripFile` for import and storage load. Unknown version / corrupt JSON never overwrites the master |
| Offline editor | Hand-rolled SW caches shell only (not trip data). Badge «Готово офлайн». New build activates **only after confirm** |
| Partner snapshot | Separate HTML template: inline CSS, no JS. Same allowlisted projection as `/glance` |
| Tests | Vitest (domain + store). Playwright smoke for `/` and `/glance`. Real iPhone for the sent HTML file |

## Explicitly not now

- React Native / Expo / monorepo (keep `src/domain` free of React/DOM)
- Shared master / sync (Phase 2: who writes, master handoff, offline edits)
- IndexedDB, Redux, generic universal SW

## Field order

1. Edit on laptop → partner HTML on phone → restore from JSON  
2. Then offline shell + confirm SW update with an open draft  
3. These are independent: a working PWA does not prove the partner file opens in airplane mode
