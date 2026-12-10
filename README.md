# Intelligent Operations Workspace (public showcase)

Author: **Saleh S. Mukhrish**

Local-first React components for operational capture: **Quick To-Do** (day-bound lists with carry-forward and trash) and **Scratchpad** (multi-surface notes, table grid, tasks pane, and split layout). Data stays in the browser under the `iow-public-` storage prefix. No backend, no API keys, no cloud sync.

## Quick start

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173` (or the URL Vite prints).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | TypeScript project build |
| `npm run lint` | Biome check |
| `npm test` | Node unit tests |
| `npm run test:e2e` | Playwright (Chromium) |
| `npm run build` | Production bundle |

E2E on Windows with system Chrome:

```powershell
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run test:e2e
```

## Package exports

- `QuickTodo` — day-keyed list, stale section, trash restore, convert-to-task
- `Scratchpad` — notebook, lined, bullets, table, tasks, split; outline and selection actions
- `KnowledgeCitation` — optional secondary demo block

See `docs/feature-parity.md` for a line-by-line matrix against GrowthHub behavior.

## License

MIT