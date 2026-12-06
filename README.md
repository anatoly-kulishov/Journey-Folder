# Journey Folder

Путевая папка: досье поездки для себя и короткий обзор для партнёра.

**Цикл:** открыл → нашёл строку → раскрыл → сохранил.  
Партнёр: снимок / Обзор → время и адрес.

## Quick start

```bash
npm install
cp .env.example .env   # при необходимости
npm run dev            # http://localhost:5173
```

| Route | Role |
|-------|------|
| `/` | Досье |
| `/glance` | Обзор |
| `/profile` | Настройки и данные |

Палитра: `#285A46` / `#EBEFEC` / `#182620` / `#52635A`.  
Контекст для агентов: [`AGENTS.md`](./AGENTS.md), [`.cursor/INDEX.md`](./.cursor/INDEX.md).

## Commands

```bash
npm run check
npm run build:tokens   # после правки src/lib/design/tokens.ts
npm run build
```

Данные поездки пока локально (TripFile). Секреты только в `.env` / хостинге.
