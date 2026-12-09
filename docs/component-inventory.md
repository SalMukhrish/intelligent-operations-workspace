# Component inventory and provenance

| Component | Inspected private source role | Public export | Included behavior | Boundary |
|---|---|---|---|---|
| Quick To-Do | IOW home task form and GrowthHub quick-todo interaction patterns (read-only review) | `QuickTodo`, `QuickTodoProps`, `TodoItem`, `TodoStorage` | Add, edit, complete/reopen, delete; bounded text; local browser persistence; keyboard editing | GrowthHub source was inspected only and is not copied. GrowthHub root had no public license during review; its source is not redistributed. |
| Scratchpad | IOW scratchpad workspace and mode vocabulary | `Scratchpad`, `ScratchpadProps`, `ScratchpadMode`, `ScratchpadStorage` | Notebook, lined, bullets, text-table, tasks, and split note surfaces; mode-specific text; tab keyboard navigation; local persistence | Richer private selection, task routing, table editing, and linked notes are outside this isolated adaptation and are not claimed here. |
| AXO Greeting | IOW AXO welcome presentation | `AxoGreeting`, `AxoGreetingProps` | Six English/Arabic messages; three-second rotation; unnamed English “Hi”; pause on hover, focus, manual toggle, typing; reduced-motion preference; RTL/LTR | Private avatar files are omitted. The showcase uses a CSS-only mark. |
| Knowledge citations | IOW Knowledge presentation patterns | `KnowledgeCitation`, `KnowledgeSource` | Selectable synthetic sources; Current / Superseded / Synthetic labels; grounded excerpt panel | Uses synthetic demo documents only. No private knowledge corpus or retrieval service is included. |
| Model authorization | IOW model-selector authorization presentation | `ModelAuthorization`, `ModelOption` | Illustrative authorized / catalog / blocked states with honest visitor-facing notes | Does **not** perform live inference. No API keys, private endpoints, or provider calls are included in the standalone showcase. |

GrowthHub Quick To-Do and Scratchpad source was read in place only. Its code and assets are not copied into this repository. The new component implementation here is released under MIT; third-party fonts, images, icons, or private branding assets are not bundled.

The README follows Problem → System → Capabilities → Architecture → Working Implementation → Verification, and separates code licensing from non-code portfolio material.
