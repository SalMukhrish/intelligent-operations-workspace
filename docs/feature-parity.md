# Feature parity

Author: **Saleh S. Mukhrish**

Matrices record the verified Quick To-Do and Scratchpad behavior in the public implementation.

## Quick To-Do

| Feature | Original source location | Public implementation | Test | Result |
|---|---|---|---|---|
| Day key and today list | `lib/quick-todo/store.ts` `selectTodayQuickTodos` | `src/lib/quick-todo/store.ts` | e2e add/persist | PASS |
| Stale incomplete items | `selectStaleQuickTodos` | `selectStaleQuickTodos` | store + UI section | PASS |
| Add, edit, complete | `quick-todo-card.tsx` | `QuickTodo.tsx` | e2e add/edit/done | PASS |
| Enter add / Shift+Enter newline | `quick-todo-card.tsx` | composer key handler | composer behavior | PASS |
| 500 character cap | store + card | `QUICK_TODO_MAX_LENGTH` | unit + input maxLength | PASS |
| Keep-visible carry-forward | `ensureQuickTodoCarryForward` | same algorithm | e2e pin control | PASS |
| Rollover metadata | `rolloverCount` | same fields | UI carried badge | PASS |
| Move to tomorrow | `moveQuickTodoToTomorrow` | same | menu + EOD | PASS |
| Bring to today | `bringQuickTodoToToday` | same | stale actions | PASS |
| Convert to task | `convertQuickTodoToTask` | local tasks store | e2e convert | PASS |
| Soft delete and restore | `deleteQuickTodo` / `restoreQuickTodo` | trash section | e2e restore | PASS |
| Permanent delete / expiry | trash retention | `purgeExpiredQuickTodos` / `permanentlyDeleteQuickTodo` | trash UI | PASS |
| Clear completed | `clearDoneQuickTodos` | same | clear completed control | PASS |
| End-of-day review | unresolved today selector | `selectUnresolvedQuickTodos` | EOD panel actions | PASS |
| Timestamps | `format-datetime.ts` | `formatQuickTodoDateTime` | metadata row | PASS |
| Context menu | card overflow menu | more-actions menu | convert/edit/delete | PASS |
| English / Arabic | i18n messages | `copy.ts` | e2e locale | PASS |
| Local persistence | browser store | `iow-public-` localStorage keys | persistence after reload | PASS |
| End-of-day task rollover | unresolved review actions | finish review and tomorrow confirmation | unit rollover + EOD controls | PASS |

## Scratchpad

| Feature | Original source location | Public implementation | Test | Result |
|---|---|---|---|---|
| Notebook, lined, bullets, table, tasks, split | `scratchpad-workspace.tsx` | `Scratchpad.tsx` | e2e tabs | PASS |
| Outline navigation | `lib/scratchpad/outline.ts` | same parser | e2e outline + unit outline | PASS |
| Selection toolbar | `scratchpad-selection-toolbar.tsx` | selection actions | e2e selection | PASS |
| Create task / quick to-do / note | `selection-actions.ts` | local adapters | e2e quick to-do from selection | PASS |
| Send selection to captures | Inbox routing | `addCapture` | captures list | PASS |
| Bullets Enter / Tab / first prefix | workspace bullets editor | `handleBulletsKeyDown` + prefix | e2e bullets | PASS |
| Table add/remove row/column | `scratchpad-table-surface.tsx` | table store + surface | e2e table | PASS |
| Compact 10×10 / focus 50×50 | table limits | compact truncate + focus limits | focus view | PASS |
| Tasks pane | action items | local tasks store | convert + tasks tab | PASS |
| Split panes and prefs | workspace prefs | prefs store, vertical panes | prefs persistence | PASS |
| Save / clear | workspace chrome | toolbar | persistence | PASS |
| Send to captures | Inbox routing | captures store | e2e captures | PASS |
| Save as note | Space Notes | saved notes store | notes list | PASS |
| Review proposals | Agent Review prompt | local review classifier + approve | e2e review | PASS |
| Focus view | `scratchpad-card.tsx` | focus panel | e2e focus | PASS |
| English / Arabic + tab a11y | mode tabs | locale tabs + arrows | e2e locale + keyboard | PASS |
| Workspace context | space association | synthetic local contexts | e2e context + unit filter | PASS |
| Linked notebook capture | inbox upsert | linked capture update | unit capture update | PASS |
