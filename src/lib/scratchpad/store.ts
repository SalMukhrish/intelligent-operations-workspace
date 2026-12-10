import { SCRATCHPAD_STORAGE_KEY, SCRATCHPAD_UPDATE_EVENT } from "./constants";
import { DEFAULT_SCRATCHPAD_STATE, type ScratchpadState } from "./types";

export const SERVER_SCRATCHPAD_STATE = DEFAULT_SCRATCHPAD_STATE;

let cachedRaw: string | null = null;
let cachedSnapshot: ScratchpadState = DEFAULT_SCRATCHPAD_STATE;

function emit(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SCRATCHPAD_UPDATE_EVENT));
}

function parseState(raw: string | null): ScratchpadState {
  if (!raw) return { ...DEFAULT_SCRATCHPAD_STATE };
  if (raw.startsWith("{")) {
    const parsed = JSON.parse(raw) as Partial<ScratchpadState>;
    return {
      ...DEFAULT_SCRATCHPAD_STATE,
      text: typeof parsed.text === "string" ? parsed.text : "",
      lastLocalSaveContent:
        typeof parsed.lastLocalSaveContent === "string"
          ? parsed.lastLocalSaveContent
          : null,
    };
  }
  return { ...DEFAULT_SCRATCHPAD_STATE, text: raw };
}

function refreshCacheFromStorage(): ScratchpadState {
  const raw =
    typeof window === "undefined"
      ? null
      : localStorage.getItem(SCRATCHPAD_STORAGE_KEY);
  if (raw === cachedRaw) return cachedSnapshot;
  cachedRaw = raw;
  cachedSnapshot = parseState(raw);
  return cachedSnapshot;
}

function writeState(state: ScratchpadState): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(SCRATCHPAD_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = state;
    emit();
  } catch {
    // storage unavailable
  }
}

export function getScratchpadState(): ScratchpadState {
  if (typeof window === "undefined") return DEFAULT_SCRATCHPAD_STATE;
  return refreshCacheFromStorage();
}

export function setScratchpadText(value: string): void {
  writeState({ ...getScratchpadState(), text: value });
}

export function markScratchpadLocalSaved(content: string): void {
  writeState({
    ...getScratchpadState(),
    lastLocalSaveContent: content.trim(),
  });
}

export function clearScratchpadText(): void {
  writeState({ ...DEFAULT_SCRATCHPAD_STATE });
}
