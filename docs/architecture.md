# Architecture

## Problem → System

Operational work benefits from a small set of dependable surfaces for near-term tasks, working notes, and a clear workspace welcome. This repository isolates those interfaces from the full Intelligent Operations Workspace so they can be run and reviewed without production services.

## Component model

```text
Vite showcase
  ├─ AxoGreeting (copy, pause state, reduced-motion preference)
  ├─ QuickTodo (task actions → TodoStorage)
  └─ Scratchpad (six editing modes → ScratchpadStorage)
       └─ Browser storage adapters (localStorage, versioned keys)
```

Components receive `locale`, optional storage adapters, and small event callbacks. The exported storage interfaces make state replaceable in an embedding app. Browser adapters catch unavailable-storage errors and keep in-memory interaction working.

## Technology choices

- React 19 and TypeScript for reusable component interfaces.
- Vite for a small standalone showcase build.
- Browser `localStorage` for isolated demo state; no server, AI, database, telemetry, or credentials.
- Node's built-in test runner for deterministic task-state tests and Playwright for browser integration checks.

## Security boundary

All text is rendered as React text. No HTML injection, network calls, analytics, or external service connections are included. Name props stay in component memory and are not transmitted. The showcase uses no private API route, environment variable, fixture, image, or database.
