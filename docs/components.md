# Component APIs

## `AxoGreeting`

`AxoGreeting({ locale, displayName?, activelyTyping?, intervalMs? })`

- `locale`: `"ar"` or `"en"`; the parent chooses document direction.
- `displayName`: optional display name; only the first whitespace-separated token appears in the first greeting.
- `activelyTyping`: stops automatic rotation while the surrounding workspace has text focus.
- `intervalMs`: defaults to 3000 and is injectable for controlled demos/tests.

The greeting starts at index zero. A button gives visitors a manual pause/resume control. Hover and keyboard focus pause rotation; `prefers-reduced-motion: reduce` holds the current message.

## `QuickTodo`

`QuickTodo({ locale, storage?, onTypingChange? })`

Supports create, edit, complete/reopen, and delete. Enter saves an edit; Escape cancels it. Text is trimmed, limited to 500 characters, and empty tasks are rejected. The `TodoStorage` adapter exposes `load()` and `save(items)`; the default adapter uses a versioned localStorage key and treats storage failures as best-effort.

## `Scratchpad`

`Scratchpad({ locale, storage?, onTypingChange? })`

Six mode-specific editable drafts persist independently: notebook, lined, bullets, table, tasks, and split. Table mode uses plain text with `|` delimiters. The tablist supports Home/End and locale-aware arrow key movement. `ScratchpadStorage` can replace localStorage with an application-owned adapter.

## State and data flow

The default app chooses English on first load. A saved `iow-public-locale` preference of `ar` or `en` is respected on later visits. Components receive locale as a prop and contain no global locale, theme, or network state. The demo updates document `lang`, `dir`, and `data-theme` attributes at the app boundary.
