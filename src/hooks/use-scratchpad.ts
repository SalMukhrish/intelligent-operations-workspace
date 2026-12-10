import { useCallback, useSyncExternalStore } from "react";
import { SCRATCHPAD_UPDATE_EVENT } from "../lib/scratchpad/constants";
import {
  clearScratchpadText,
  getScratchpadState,
  markScratchpadLocalSaved,
  SERVER_SCRATCHPAD_STATE,
  setScratchpadText,
} from "../lib/scratchpad/store";

function subscribe(callback: () => void) {
  window.addEventListener(SCRATCHPAD_UPDATE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SCRATCHPAD_UPDATE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useScratchpad() {
  const state = useSyncExternalStore(
    subscribe,
    getScratchpadState,
    () => SERVER_SCRATCHPAD_STATE,
  );

  return {
    text: state.text,
    lastLocalSaveContent: state.lastLocalSaveContent,
    setText: useCallback((value: string) => setScratchpadText(value), []),
    markLocalSaved: useCallback(
      (content: string) => markScratchpadLocalSaved(content),
      [],
    ),
    clear: useCallback(() => clearScratchpadText(), []),
  };
}
