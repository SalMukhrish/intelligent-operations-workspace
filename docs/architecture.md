# Architecture

## Problem → System

Day-bound actions and working notes need durable local state, keyboard access, and clear routing into tasks and notes. The public package provides those surfaces as standalone components that run without production services.

## Component model

```text
Vite showcase
  ├─ QuickTodo
  │    ├─ day-cycle carry-forward
  │    ├─ local tasks store (convert-to-task)
  │    └─ trash restore / purge
  ├─ Scratchpad
  │    ├─ notebook / lined / bullets stores
  │    ├─ table grid store
  │    ├─ tasks pane over the local tasks store
  │    ├─ split prefs
  │    ├─ outline + selection actions
  │    ├─ workspace context, captures, and saved notes
  │    └─ review proposals for human approval
  └─ KnowledgeCitation (synthetic sources)
```

Components receive `locale` and optional typing callbacks. Stores use browser `localStorage` with `iow-public-` keys and dispatch update events so hooks stay in sync across the page.

## Technology choices

- React 19 and TypeScript for reusable component interfaces
- Vite for the standalone showcase
- Browser localStorage for isolated demo state
- Node’s built-in test runner and Playwright for verification

## Security boundary

Text is rendered as React text. The showcase makes no network calls, uses no credentials, and does not include private application configuration or databases.
