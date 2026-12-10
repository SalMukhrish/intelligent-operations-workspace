/** @deprecated Legacy v1 keys — use lib/quick-todo and lib/scratchpad stores instead. */
import type { ScratchpadMode } from "./types";

const notesKey = "iow-public-scratchpad-v1";

const emptyNotes = (): Record<ScratchpadMode, string> => ({
  notebook: "",
  lined: "",
  bullets: "",
  table: "",
  tasks: "",
  split: "",
});

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Migration helper only — prefer scratchpad workspace stores. */
export function loadLegacyScratchpadNotes(): Record<ScratchpadMode, string> {
  const stored = safeRead<Partial<Record<ScratchpadMode, string>>>(
    notesKey,
    {},
  );
  return { ...emptyNotes(), ...stored };
}
