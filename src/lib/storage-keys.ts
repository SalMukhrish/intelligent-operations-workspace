/** Local-first persistence keys for the public showcase (browser only). */
export const IOW_PUBLIC_STORAGE = {
  locale: "iow-public-locale",
  quickTodos: "iow-public-quick-todos",
  tasks: "iow-public-tasks",
  scratchpad: "iow-public-scratchpad",
  scratchpadSuite: "iow-public-scratchpad-suite-v1",
  scratchpadTable: "iow-public-scratchpad-table",
  scratchpadWorkspacePrefs: "iow-public-scratchpad-workspace-prefs",
  savedNotes: "iow-public-saved-notes",
  captures: "iow-public-captures",
} as const;

export const IOW_PUBLIC_EVENTS = {
  quickTodos: "iow-public-quick-todos-update",
  tasks: "iow-public-tasks-update",
  scratchpad: "iow-public-scratchpad-update",
  scratchpadSuite: "iow-public-scratchpad-suite-update",
  scratchpadTable: "iow-public-scratchpad-table-update",
  scratchpadWorkspacePrefs: "iow-public-scratchpad-workspace-prefs-update",
  savedNotes: "iow-public-saved-notes-update",
  captures: "iow-public-captures-update",
} as const;
