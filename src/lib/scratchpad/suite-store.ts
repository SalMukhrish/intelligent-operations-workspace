import {
  SCRATCHPAD_SUITE_STORAGE_KEY,
  SCRATCHPAD_SUITE_UPDATE_EVENT,
} from "./constants";

export type ScratchpadSuiteState = {
  version: number;
  linedText: string;
  bulletsText: string;
};

export const SCRATCHPAD_SUITE_VERSION = 1;

export const DEFAULT_SCRATCHPAD_SUITE: ScratchpadSuiteState = {
  version: SCRATCHPAD_SUITE_VERSION,
  linedText: "",
  bulletsText: "",
};

let snapshot: ScratchpadSuiteState = { ...DEFAULT_SCRATCHPAD_SUITE };
let snapshotRaw: string | null | undefined;

export const SERVER_SCRATCHPAD_SUITE: ScratchpadSuiteState = {
  ...DEFAULT_SCRATCHPAD_SUITE,
};

function normalizeSuite(raw: unknown): ScratchpadSuiteState {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_SCRATCHPAD_SUITE };
  }
  const row = raw as Record<string, unknown>;
  return {
    version: SCRATCHPAD_SUITE_VERSION,
    linedText: typeof row.linedText === "string" ? row.linedText : "",
    bulletsText: typeof row.bulletsText === "string" ? row.bulletsText : "",
  };
}

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SCRATCHPAD_SUITE_UPDATE_EVENT));
}

export function getScratchpadSuite(): ScratchpadSuiteState {
  if (typeof window === "undefined") return SERVER_SCRATCHPAD_SUITE;
  try {
    const raw = localStorage.getItem(SCRATCHPAD_SUITE_STORAGE_KEY);
    if (raw === snapshotRaw) return snapshot;
    snapshotRaw = raw;
    snapshot = raw
      ? normalizeSuite(JSON.parse(raw))
      : { ...DEFAULT_SCRATCHPAD_SUITE };
    return snapshot;
  } catch {
    snapshot = { ...DEFAULT_SCRATCHPAD_SUITE };
    return snapshot;
  }
}

function write(next: ScratchpadSuiteState) {
  if (typeof window === "undefined") return;
  const normalized = normalizeSuite(next);
  const serialized = JSON.stringify(normalized);
  localStorage.setItem(SCRATCHPAD_SUITE_STORAGE_KEY, serialized);
  snapshot = normalized;
  snapshotRaw = serialized;
  emit();
}

export function setLinedText(value: string) {
  write({ ...getScratchpadSuite(), linedText: value });
}

export function setBulletsText(value: string) {
  write({ ...getScratchpadSuite(), bulletsText: value });
}
