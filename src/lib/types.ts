export type Locale = "ar" | "en";

export type {
  ScratchpadSplitPane,
  ScratchpadSurfaceMode as ScratchpadMode,
} from "./scratchpad/workspace-prefs";

import type { ScratchpadSurfaceMode } from "./scratchpad/workspace-prefs";

export const SCRATCHPAD_MODES: readonly ScratchpadSurfaceMode[] = [
  "notebook",
  "lined",
  "bullets",
  "table",
  "tasks",
  "split",
] as const;
