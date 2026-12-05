# Fork: Repdraft → Journey Folder

## Done

- Next.js MVP archived on branch `archive/next-mvp` (TripFile, glance, partner HTML).
- Working tree replaced with a full copy of Repdraft (web + `mobile/`), without `.env` / `node_modules`.

## Next (strip → plant)

1. **Web-first:** keep SvelteKit PWA shell, tabbar, tokens, sheets, btn system.
2. Remove gym surfaces: live workout, catalog, coach, billing, AI, Quest, exercise media (respect `NOTICE.md` / Gym visual - delete media rather than rebrand it).
3. Retarget routes to **Досье** / **Обзор** (+ trip menu).
4. Retarget tokens to folder palette: brand `#285A46`, bg `#EBEFEC`, ink `#182620`, muted `#52635A`.
5. Port domain from `archive/next-mvp`: `src/domain/*`, TripStore, partner snapshot HTML (pure TS - no React).
6. Drop RN/`mobile` from the default path until a later phase (or delete when unused).

## Restore old MVP

```bash
git switch archive/next-mvp
```
