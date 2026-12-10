# Intelligent Operations Workspace

An AI-powered operations workspace connecting projects, tasks, decisions, knowledge, team collaboration, and evidence-grounded agents.

This repository publishes reusable React/TypeScript components from Saleh S. Mukhrish’s Intelligent Operations Workspace, with a standalone interactive showcase. The live product is available at [intelligent-operations.firmplane.com](https://intelligent-operations.firmplane.com).

**Live demo:** [intelligent-operations.firmplane.com](https://intelligent-operations.firmplane.com)  
**FIRMPLANE:** [firmplane.com](https://firmplane.com)

## Product Overview

Operational work is split across same-day actions, working notes, structured tables, and follow-up tasks. Intelligent Operations Workspace keeps those surfaces together so teams can capture, carry forward, and review work without leaving the workspace.

The public package provides the reusable capture layer: typed components, local persistence, and an independently runnable showcase that needs no credentials or backend services.

## Capabilities

- **Quick To-Do** — day-keyed items with add, inline edit, completion, keep-visible carry-forward, stale-day recovery, move-to-tomorrow, convert-to-task, end-of-day review, and trash restore
- **Scratchpad** — notebook, lined, bullets, table grid, tasks, and split panes, with outline navigation, selection actions, workspace context, local captures, saved notes, review proposals, and focus view
- **Knowledge citations** — selectable synthetic sources with Current, Superseded, and Synthetic status and a grounded excerpt panel

## A Look Inside

| Operations Workspace | AXO Agent Experience |
|---|---|
| ![Operations Workspace](assets/operations-workspace.png) Home command center with English operational context, Team Spaces question, and cited agent response. | ![AXO Agent Experience](assets/axo-agent.png) Agent workbench answering how Team Spaces supports coordination, accountability, and decision-making, with cited knowledge sources. |

| Tasks & Delivery | Interactive Components |
|---|---|
| ![Tasks and Delivery](assets/tasks-delivery.png) Product delivery readiness, requirements, and project tasks. | ![Interactive Components](assets/component-showcase.png) Home workspace with Daily brief, Personal list, Scratchpad table mode, and the AXO model selector. |

## Architecture

```text
src/components/   Reusable React components and public exports
src/hooks/        External-store hooks for Quick To-Do, Scratchpad, and tasks
src/lib/          Stores, types, locale copy, outline, review, and persistence keys
examples/         Embedding example
tests/            Node unit tests and Playwright browser tests
assets/           Portfolio screenshots for README presentation
docs/             Architecture, component contracts, and feature-parity notes
```

React 19 and TypeScript define the component contracts. Vite builds the showcase. Browser `localStorage` keys use the `iow-public-` prefix. See [architecture](docs/architecture.md), [component contracts](docs/components.md), and [feature parity](docs/feature-parity.md).

## Open-Source Components

`QuickTodo` manages day-bound items, carry-forward, conversion into local tasks, and trash restore.

`Scratchpad` provides six editing modes, outline navigation, selection routing, table editing, task lists, split panes, captures, saved notes, review proposals, and a focus view.

Import both components from `src/components`. See [`examples/usage.tsx`](examples/usage.tsx).

## Working Implementation

```bash
npm ci
npm run dev
```

Open the URL printed by Vite (normally `http://127.0.0.1:5173`).

```bash
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

## Verification

Automated checks cover Quick To-Do workflows, Scratchpad modes and persistence, bilingual direction, theme switching, citation selection, and a 390px viewport. See [verification](docs/verification.md).

Showcase records are synthetic and stored locally in the browser. First visit defaults to English; a saved language preference is restored on later visits.

## Author

**Saleh S. Mukhrish**  
AI Product & Solutions Builder · FIRMPLANE

- [firmplane.com](https://firmplane.com)
- [GitHub](https://github.com/SalMukhrish)
- [LinkedIn](https://www.linkedin.com/in/salmukhrish/)

## License

Source code in this repository is licensed under the [MIT License](LICENSE).

Documentation, screenshots, diagrams, and other non-code assets are © 2026 Saleh S. Mukhrish. All rights reserved. See [COPYRIGHT](COPYRIGHT).
