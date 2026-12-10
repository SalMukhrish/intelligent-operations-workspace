# Verification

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

Portfolio screenshots under `assets/` show authentic English interfaces:

| Asset | Source | Notes |
|---|---|---|
| `operations-workspace.png` | Live IOW Home | English Home with Team Spaces question and cited agent reply |
| `axo-agent.png` | Live IOW Agent Workbench | Team Spaces operational question with cited knowledge sources |
| `tasks-delivery.png` | Live IOW Product Delivery | Delivery readiness and project tasks |
| `component-showcase.png` | Local Vite showcase | Quick To-Do and Scratchpad |

AXO screenshot question:

> How does Team Spaces improve operational coordination, accountability, and decision-making across a project?

The captured reply distinguishes scripted Team Spaces collaboration from autonomous production activity and cites knowledge passages.

First-visit locale defaults to English (`lang=en`, `dir=ltr`). A saved `iow-public-locale` of `ar` or `en` is restored on later visits.
