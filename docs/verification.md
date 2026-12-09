# Verification

Latest local verification for the public showcase:

```bash
npm ci
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

## Screenshot evidence

Portfolio screenshots under `assets/` were captured from authentic English (EN) sessions:

| Asset | Source | Notes |
|---|---|---|
| `operations-workspace.png` | Live IOW Home | English UI, synthetic demo data |
| `axo-agent.png` | Live IOW Agent Workbench | Team Spaces operational question + real DeepSeek reply with citations |
| `tasks-delivery.png` | Live IOW Product Delivery | English delivery readiness and project tasks |
| `component-showcase.png` | Local Vite showcase | Quick To-Do, Scratchpad, citations, model authorization |

AXO screenshot question:

> How does Team Spaces improve operational coordination, accountability, and decision-making across a project?

The captured reply distinguishes scripted Team Spaces collaboration from autonomous production activity and cites knowledge passages.

First-visit locale defaults to English (`lang=en`, `dir=ltr`). A saved `iow-public-locale` of `ar` or `en` is restored on later visits. Model-authorization cards are illustrative UI only and do not call inference providers.
