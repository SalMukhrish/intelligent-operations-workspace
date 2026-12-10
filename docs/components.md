# Component APIs

## `QuickTodo`

`QuickTodo({ locale, onTypingChange? })`

Day-keyed list with a 500-character composer. Enter adds an item; Shift+Enter inserts a newline. Items support inline edit, completion, keep-visible carry-forward, move to tomorrow, bring to today, convert to a local task, end-of-day review, and trash restore or permanent delete.

## `Scratchpad`

`Scratchpad({ locale, onTypingChange? })`

Modes: notebook, lined, bullets, table, tasks, and split. A workspace context associates notes, captures, and tasks with Operations, Product Delivery, or Team Spaces. Notebook supports outline navigation and a selection toolbar for creating a task, a quick to-do, a saved note, or a capture. Bullets insert the next marker on Enter and indent with Tab. Table mode edits headers and cells and can add or remove rows and columns. Tasks mode lists local action items with add, rename, complete, and delete. Split mode keeps independent top and bottom panes. Save, captures, saved notes, review proposals, and focus view persist with the rest of the surface.

## `KnowledgeCitation`

`KnowledgeCitation({ locale, sources? })`

Selectable synthetic sources with Current, Superseded, and Synthetic labels and a grounded excerpt panel.

## State and data flow

The default app chooses English on first load. A saved `iow-public-locale` preference of `ar` or `en` is restored on later visits. Components receive locale as a prop. The demo updates document `lang`, `dir`, and `data-theme` at the app boundary.
