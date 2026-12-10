import { IOW_PUBLIC_EVENTS, IOW_PUBLIC_STORAGE } from "../storage-keys";

export const SCRATCHPAD_WORKSPACE_PREFS_KEY =
  IOW_PUBLIC_STORAGE.scratchpadWorkspacePrefs;
export const SCRATCHPAD_WORKSPACE_PREFS_EVENT =
  IOW_PUBLIC_EVENTS.scratchpadWorkspacePrefs;

export type ScratchpadSurfaceMode =
  | "notebook"
  | "lined"
  | "bullets"
  | "table"
  | "tasks"
  | "split";

export type ScratchpadSplitPane =
  | "notebook"
  | "lined"
  | "bullets"
  | "table"
  | "tasks";

export type ScratchpadWorkspacePrefs = {
  mode: ScratchpadSurfaceMode;
  splitTop: ScratchpadSplitPane;
  splitBottom: ScratchpadSplitPane;
};

export const DEFAULT_SCRATCHPAD_WORKSPACE_PREFS: ScratchpadWorkspacePrefs = {
  mode: "notebook",
  splitTop: "tasks",
  splitBottom: "notebook",
};

const MODES = new Set<string>([
  "notebook",
  "lined",
  "bullets",
  "table",
  "tasks",
  "split",
]);

const PANES = new Set<string>([
  "notebook",
  "lined",
  "bullets",
  "table",
  "tasks",
]);

function normalizePrefs(raw: unknown): ScratchpadWorkspacePrefs {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_SCRATCHPAD_WORKSPACE_PREFS };
  }
  const row = raw as Record<string, unknown>;

  let mode: ScratchpadSurfaceMode = "notebook";
  if (MODES.has(String(row.mode))) {
    mode = row.mode as ScratchpadSurfaceMode;
  }

  let splitTop: ScratchpadSplitPane = "tasks";
  if (PANES.has(String(row.splitTop))) {
    splitTop = row.splitTop as ScratchpadSplitPane;
  }

  let splitBottom: ScratchpadSplitPane = "notebook";
  if (PANES.has(String(row.splitBottom))) {
    splitBottom = row.splitBottom as ScratchpadSplitPane;
  }

  if (splitTop === splitBottom) {
    splitBottom = splitTop === "tasks" ? "notebook" : "tasks";
  }

  return { mode, splitTop, splitBottom };
}

let snapshot: ScratchpadWorkspacePrefs = DEFAULT_SCRATCHPAD_WORKSPACE_PREFS;
let snapshotRaw: string | null | undefined;

export const SERVER_SCRATCHPAD_WORKSPACE_PREFS: ScratchpadWorkspacePrefs =
  DEFAULT_SCRATCHPAD_WORKSPACE_PREFS;

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SCRATCHPAD_WORKSPACE_PREFS_EVENT));
}

export function getScratchpadWorkspacePrefs(): ScratchpadWorkspacePrefs {
  if (typeof window === "undefined") return SERVER_SCRATCHPAD_WORKSPACE_PREFS;
  try {
    const raw = localStorage.getItem(SCRATCHPAD_WORKSPACE_PREFS_KEY);
    if (raw === snapshotRaw) return snapshot;
    snapshotRaw = raw;
    snapshot = raw
      ? normalizePrefs(JSON.parse(raw))
      : { ...DEFAULT_SCRATCHPAD_WORKSPACE_PREFS };
    return snapshot;
  } catch {
    snapshot = { ...DEFAULT_SCRATCHPAD_WORKSPACE_PREFS };
    return snapshot;
  }
}

export function setScratchpadWorkspacePrefs(
  patch: Partial<ScratchpadWorkspacePrefs>,
): ScratchpadWorkspacePrefs {
  const next = normalizePrefs({ ...getScratchpadWorkspacePrefs(), ...patch });
  if (typeof window === "undefined") return next;
  localStorage.setItem(SCRATCHPAD_WORKSPACE_PREFS_KEY, JSON.stringify(next));
  snapshot = next;
  snapshotRaw = localStorage.getItem(SCRATCHPAD_WORKSPACE_PREFS_KEY);
  emit();
  return next;
}
