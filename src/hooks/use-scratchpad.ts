import { useCallback, useSyncExternalStore } from "react";
import { SCRATCHPAD_UPDATE_EVENT } from "../lib/scratchpad/constants";
import {
  clearScratchpadText,
  getScratchpadState,
  markScratchpadLocalSaved,
  markScratchpadSynced,
  SERVER_SCRATCHPAD_STATE,
  setScratchpadSpace,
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
    linkedInboxId: state.linkedInboxId,
    spaceId: state.spaceId,
    spaceName: state.spaceName,
    lastSavedContent: state.lastSavedContent,
    lastLocalSaveContent: state.lastLocalSaveContent,
    setText: useCallback((value: string) => setScratchpadText(value), []),
    setSpace: useCallback(
      (spaceId: string | null, spaceName: string | null) =>
        setScratchpadSpace(spaceId, spaceName),
      [],
    ),
    markLocalSaved: useCallback(
      (content: string) => markScratchpadLocalSaved(content),
      [],
    ),
    markSynced: useCallback(
      (
        linkedInboxId: string,
        content: string,
        spaceId: string | null,
        spaceName: string | null,
      ) => markScratchpadSynced(linkedInboxId, content, spaceId, spaceName),
      [],
    ),
    clear: useCallback(() => clearScratchpadText(), []),
  };
}
