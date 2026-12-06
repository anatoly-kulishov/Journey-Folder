# Delivery

| Клиент | Стек | Роль |
|---|---|---|
| **Web / PWA** | SvelteKit + `@sveltejs/adapter-node` | Досье, Обзор, Профиль |

Каноникал по умолчанию: `https://journey-folder.pages.dev` (см. `src/lib/seo/site.ts`). Прод-хост и деплой настраиваются через `PUBLIC_SITE_URL` и GitHub Actions `Deploy web (RF VPS)` когда VPS готов.

Общее поведение: [`src/lib/domain/trip`](../../src/lib/domain/trip).

| Слой | Путь |
|---|---|
| Domain | [`src/lib/domain/trip`](../../src/lib/domain/trip) |
| Design tokens | [`src/lib/design/tokens.ts`](../../src/lib/design/tokens.ts) → `npm run build:tokens` |

**Не делать:** Capacitor / Cordova, второй параллельный клиент без явного запроса.
