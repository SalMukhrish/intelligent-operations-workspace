import { useCallback, useSyncExternalStore } from "react";
import { SCRATCHPAD_SUITE_UPDATE_EVENT } from "../lib/scratchpad/constants";
import {
  getScratchpadSuite,
  SERVER_SCRATCHPAD_SUITE,
  setBulletsText,
  setLinedText,
} from "../lib/scratchpad/suite-store";

function subscribe(cb: () => void) {
  window.addEventListener(SCRATCHPAD_SUITE_UPDATE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(SCRATCHPAD_SUITE_UPDATE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useScratchpadSuite() {
  const suite = useSyncExternalStore(
    subscribe,
    getScratchpadSuite,
    () => SERVER_SCRATCHPAD_SUITE,
  );

  return {
    linedText: suite.linedText,
    bulletsText: suite.bulletsText,
    setLinedText: useCallback((v: string) => setLinedText(v), []),
    setBulletsText: useCallback((v: string) => setBulletsText(v), []),
  };
}
