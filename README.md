# Intelligent Operations Workspace

An AI-powered operations workspace connecting projects, tasks, decisions, knowledge, team collaboration, and evidence-grounded agents.

This public repository publishes reusable React/TypeScript components extracted from Saleh S. Mukhrish’s Intelligent Operations Workspace, together with a standalone interactive showcase. It is a working reference implementation — not the private production application.

**Live demo:** [intelligent-operations.firmplane.com](https://intelligent-operations.firmplane.com)  
**FIRMPLANE:** [firmplane.com](https://firmplane.com)

## Problem → System

Operational work is fragmented across task lists, notes, knowledge sources, and agent conversations. Intelligent Operations Workspace brings those surfaces into one bilingual workspace with explicit human control, synthetic demo boundaries, and governed AI assistance.

This repository focuses on the reusable interface layer: typed components, local persistence adapters, and an independently runnable showcase that needs no private credentials or backend services.

## Capabilities

- **Quick To-Do** — add, edit, complete/reopen, and delete tasks with browser-local persistence
- **Scratchpad** — notebook, lined, bullets, table-text, tasks-text, and split surfaces with per-mode restore
- **AXO Greeting** — bilingual rotating greetings with pause, reduced-motion, and anonymous “Hi” fallback
- **Knowledge citations** — selectable synthetic sources with Current / Superseded / Synthetic status
- **Model authorization** — authorized, catalog, and blocked provider states without private inference

## Architecture

```text
src/components/   Reusable React components and public exports
src/lib/          Locale copy, types, storage adapters, deterministic task state
examples/         Embedding example
tests/            Node unit tests and Playwright browser tests
assets/           Portfolio screenshots for README presentation
docs/             Architecture and component notes
```

React 19 and TypeScript define the component contracts. Vite builds the showcase. No AI provider, private database, analytics pipeline, or environment secret is required for local operation.

See [architecture](docs/architecture.md) and the [component inventory](docs/component-inventory.md).

## A Look Inside

| Operations Workspace | AXO Agent Experience |
|---|---|
| ![Operations Workspace](assets/operations-workspace.png) Home command center with bilingual operational context. | ![AXO Agent Experience](assets/axo-agent.png) Agent workbench answering how Team Spaces supports coordination, accountability, and decision-making, with cited knowledge sources. |

| Tasks & Delivery | Interactive Components |
|---|---|
| ![Tasks and Delivery](assets/tasks-delivery.png) Product delivery readiness, requirements, and project tasks. | ![Interactive Components](assets/component-showcase.png) Quick To-Do, Scratchpad, and greeting components in the public showcase. |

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

Import the components from `src/components` into a React 19 project. See [`examples/usage.tsx`](examples/usage.tsx) and [API notes](docs/components.md).

## Verification

Automated checks cover task CRUD and restore, Scratchpad mode persistence, bilingual direction, theme switching, greeting timing and reduced motion, citation selection, model-authorization states, and a 390px viewport. See [verification](docs/verification.md).

## Scope and Boundary

All showcase records are synthetic and stored locally in the browser. This repository does not include private application configuration, production AI services, visitor databases, customer records, or Company OS internals. The Scratchpad table mode is editable plain text using `|` separators; it does not claim spreadsheet behavior.

## Author

**Saleh S. Mukhrish**  
AI Product & Solutions Builder · FIRMPLANE

- [firmplane.com](https://firmplane.com)
- [GitHub](https://github.com/SalMukhrish)
- [LinkedIn](https://www.linkedin.com/in/salmukhrish/)

## License

Source code in this repository is licensed under the [MIT License](LICENSE).

Documentation, screenshots, diagrams, and other non-code assets are © 2026 Saleh Mukhrish. All rights reserved. See [COPYRIGHT](COPYRIGHT).
