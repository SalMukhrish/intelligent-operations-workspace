# Feature parity matrices

Author: **Saleh S. Mukhrish**

Reference behavior: GrowthHub local-first Quick To-Do and Scratchpad (no Supabase, no private `ghos-` keys).

## Quick To-Do

| Capability | GrowthHub | Public showcase |
| --- | --- | --- |
| `iow-public-` localStorage | `ghos-quick-todos` | `iow-public-quick-todos` |
| Day key (local TZ) | Yes | Yes |
| Today vs stale lists | Yes | Yes |
| Add / edit / done | Yes | Yes |
| Enter add, Shift+Enter newline | Yes | Yes |
| 500 char cap | Yes | Yes |
| keepVisible carry-forward | Yes | Yes |
| Rollover metadata | Yes | Yes |
| Move tomorrow | Yes | Yes |
| Bring to today | Yes | Yes |
| Convert to task (local tasks store) | Yes | Yes |
| Soft delete + trash restore | Yes | Yes |
| Timestamps (created/completed) | Yes | Yes |
| Context menu / more actions | Yes | Yes |
| EN / AR copy | Yes | Yes |
| Cloud sync | Optional | **No** |

## Scratchpad

| Capability | GrowthHub | Public showcase |
| --- | --- | --- |
| Modes: notebook, lined, bullets, table, tasks, split | Yes | Yes |
| Outline (headings) | Yes | Yes |
| Selection toolbar (≥2 chars) | Yes | Yes |
| Quick To-Do / Task / save note from selection | Yes | Yes (local saved notes) |
| Bullets Enter / Tab | Yes | Yes |
| Table add/remove row/col | Yes | Yes |
| Tasks mode (local tasks) | Yes | Yes |
| Split panes + prefs | Yes | Yes |
| Save / Clear | Yes | Yes |
| EN / AR + a11y tabs | Yes | Yes |
| Inbox / spaces / agent review | Yes | **No** (out of scope) |

## Storage keys (public)

| Key | Purpose |
| --- | --- |
| `iow-public-quick-todos` | Quick to-do items + day metadata |
| `iow-public-tasks` | Full tasks for convert + scratchpad tasks mode |
| `iow-public-scratchpad` | Notebook text + save marker |
| `iow-public-scratchpad-suite-v1` | Lined + bullets drafts |
| `iow-public-scratchpad-table` | Structured table grid |
| `iow-public-scratchpad-workspace-prefs` | Mode + split prefs |
| `iow-public-saved-notes` | Notes from selection toolbar |
| `iow-public-locale` | `en` / `ar` |