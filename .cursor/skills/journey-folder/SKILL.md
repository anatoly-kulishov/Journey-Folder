---
name: journey-folder
description: >
  Trip dossier on SvelteKit web/PWA, shared trip domain. Use when working in
  Journey Folder: folder loop UX, domain→storage→UI, TripFile, profile settings.
---

# Journey Folder

## Stack

| Layer | Path |
|-------|------|
| Domain | `src/lib/domain/trip` |
| Storage | `src/lib/storage/trip` + `src/lib/stores/tripFile` |
| UI | `src/routes` + `src/lib/components` |
| Tokens | `src/lib/design/tokens.ts` → `npm run build:tokens` |

## Sacred loops

- Master: open → find row → expand → save
- Partner: glance/snapshot → time + address

## Commands

```bash
npm run dev
npm run check
npm run build:tokens
npm run build
```

See `AGENTS.md` and `.cursor/INDEX.md`.
