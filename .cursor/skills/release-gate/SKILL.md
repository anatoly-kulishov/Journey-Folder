---
name: release-gate
description: >-
  Pre-release gate for Journey Folder. Use when the user says release gate, релиз-гейт,
  готовность к релизу, pre-release, перед релизом, release check, or asks to
  verify the app is ready to ship. Runs checks, QA matrix, READY/NOT READY verdict.
disable-model-invocation: true
---

# Release Gate (Journey Folder)

**Trigger:** `release gate` · `релиз-гейт` · `готовность к релизу` · `pre-release` · `перед релизом`

North star: folder loop (open → find row → expand → save). См. `.cursorrules`, `mvp.mdc`, `release-branches.mdc`.

## 1. Release hygiene

- Сверь `git tag --sort=-v:refname | head -1` / `gh release list` с `package.json` `version` и именем ветки (`feat/vX.Y.Z-slug` → `"version": "X.Y.Z"`).
- Diff ветки vs `main`: только ожидаемые изменения, без `.env`/секретов.
- `npm run build` - exit 0.

## 2. Автопроверки

```bash
npm run check
npm run build
```

## 3. Code review (блокеры)

- Слои: `domain/trip` чистый, UI не лезет в storage напрямую.
- MVP: touch ≥48px, одна primary CTA на экран, `AppLoader` на boot.
- Без em-dash в UI copy.
- Legal placeholders честные, если деплой публичный.

## 4. Ручной QA

- Досье: демо-поездка, раскрытие строки, сохранение поля.
- Обзор: время и адрес на первом экране.
- Профиль: backup / reset ConfirmSheet.

## Verdict

**READY** или **NOT READY** с конкретными блокерами.
