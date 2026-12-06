# Agent context (single home)

Всё, что нужно агентам и Cursor в этом репо, лежит здесь: **`.cursor/`**.

Корневые файлы для людей и внешних инструментов (не дублировать содержимое сюда):

| File | Role |
|------|------|
| [`AGENTS.md`](../AGENTS.md) | Короткий вход: команды + указатель сюда |
| [`.cursorrules`](../.cursorrules) | Always-on coding/UX rules (Cursor root) |
| [`NOTICE.md`](../NOTICE.md) | Attribution |

## Layout

```text
.cursor/
  INDEX.md          ← this map
  product/          ← delivery, testing
  rules/            ← project rules (.mdc)
  skills/           ← repeatable workflows
  agents/           ← verifier / debugger / auditor
```

### product/

| File | When |
|------|------|
| `delivery.md` | Web/PWA role, site URL, deploy pointer |
| `testing.md` | Check/build until E2E returns |

### rules/

| File | When |
|------|------|
| `mvp.mdc` | Scope (always) |
| `dual-client-parity.mdc` | Web-first layering (always) |
| `architecture.mdc` | Layers (always) |
| `release-branches.mdc` | Semver / branches |
| `svelte-ts.mdc` | Svelte/TS in `src/**` |
| `no-ai-markers.mdc` | Copy tells |

### skills/

| Skill | Trigger |
|-------|---------|
| `journey-folder/` | Any work in this repo (stack context) |
| `release-gate/` | `release gate` / перед релизом |
| `grinding-until-pass/` | Fix until check green |
| `responsive-testing/` | UI / viewport QA |
| `suggesting-cursor-rules/` | Same mistake twice → new rule |

### agents/

| Agent | Role |
|-------|------|
| `verifier.md` | After “done”: `npm run check` |
| `debugger.md` | Typecheck / runtime failures |
| `auditor.md` | Security + perf before PR |

## Как читать агентам

Читай файлы **отсюда** (`.cursor/`) и корневые `AGENTS.md` / `.cursorrules`.
