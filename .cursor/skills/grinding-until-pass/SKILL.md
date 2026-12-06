---
name: grinding-until-pass
description: >-
  Autonomous fix loop for Journey Folder: edit → npm run check → analyze
  failure → fix → repeat until green. Use when user wants typecheck pass,
  "fix until checks pass", or after non-trivial code changes before done.
disable-model-invocation: true
---

# Grinding Until Pass

Autonomous quality loop. Do not claim done until every step exits 0.

## Loop

```
Apply fix → npm run check → (fail: analyze / fix) → DONE
```

## Commands (repo root)

```bash
npm run check
```

If tokens changed: `npm run build:tokens` then `npm run check:tokens` when that script exists.

## Rules

- Do not weaken types or skip failing checks to "get green".
- Prefer root-cause fixes over silencing errors.
- Stop and report if the same failure repeats twice with no progress.
