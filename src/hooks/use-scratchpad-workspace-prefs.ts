import { useCallback, useSyncExternalStore } from "react";
import {
  getScratchpadWorkspacePrefs,
  SCRATCHPAD_WORKSPACE_PREFS_EVENT,
  type ScratchpadWorkspacePrefs,
  SERVER_SCRATCHPAD_WORKSPACE_PREFS,
  setScratchpadWorkspacePrefs,
} from "../lib/scratchpad/workspace-prefs";

function subscribe(cb: () => void) {
  window.addEventListener(SCRATCHPAD_WORKSPACE_PREFS_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(SCRATCHPAD_WORKSPACE_PREFS_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useScratchpadWorkspacePrefs() {
  const prefs = useSyncExternalStore(
    subscribe,
    getScratchpadWorkspacePrefs,
    () => SERVER_SCRATCHPAD_WORKSPACE_PREFS,
  );

  return {
    prefs,
    setPrefs: useCallback(
      (patch: Partial<ScratchpadWorkspacePrefs>) =>
        setScratchpadWorkspacePrefs(patch),
      [],
    ),
  };
}
