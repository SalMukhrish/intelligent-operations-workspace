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
| `component-showcase.png` | Live IOW Home | Daily brief, Personal list, Scratchpad table mode, and the AXO model selector |

AXO screenshot question:

> How does Team Spaces improve operational coordination, accountability, and decision-making across a project?

The captured reply cites knowledge passages from the workspace.

First-visit locale defaults to English (`lang=en`, `dir=ltr`). A saved `iow-public-locale` of `ar` or `en` is restored on later visits.
