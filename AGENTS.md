# Journey Folder - guide for humans and agents

**All agent / Cursor context lives in [`.cursor/`](.cursor/).** Start at [`.cursor/INDEX.md`](.cursor/INDEX.md).

Forked UI shell from Repdraft; product is a trip dossier. Previous Next MVP: branch `archive/next-mvp`. Strip plan: [`tasks/fork-from-repdraft.md`](tasks/fork-from-repdraft.md).

## North star

Comfort of the folder loop above feature count.
Master: open → find row → expand → save. Partner: glance/snapshot → time + address.

## Stack

SvelteKit web/PWA. Domain: `src/lib/domain/trip`. Storage: local TripFile (Supabase later via Profile).

## Commands

```bash
npm install
cp .env.example .env   # when needed
npm run dev            # http://localhost:5173
npm run check          # svelte-check
npm run build:tokens   # after editing src/lib/design/tokens.ts
npm run build
npm run preview
npm run bump:version -- 0.0.2
```

E2E пока нет - см. [`.cursor/product/testing.md`](.cursor/product/testing.md).

Shared colors/spacing: `src/lib/design/tokens.ts`. Routes: `/` Досье, `/glance` Обзор, `/profile`.

## Secrets

Keys in `.env` / hosting only. No URL/JWT in source.
