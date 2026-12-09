import { isTodoItem } from "./todo-state.mjs";
import type { ScratchpadMode, ScratchpadStorage, TodoStorage } from "./types";

const todoKey = "iow-public-quick-todo-v1";
const notesKey = "iow-public-scratchpad-v1";
const emptyNotes = (): Record<ScratchpadMode, string> => ({
  notebook: "",
  lined: "",
  bullets: "",
  table:
    "Project | Owner | Next step\nBooking refresh | Product | Review evidence",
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

function safeWrite(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be disabled or full; current React state remains usable.
  }
}

export const browserTodoStorage: TodoStorage = {
  load: () => {
    const value = safeRead<unknown>(todoKey, []);
    if (!Array.isArray(value)) return [];
    return value.filter(isTodoItem);
  },
  save: (items) => safeWrite(todoKey, items),
};

export const browserScratchpadStorage: ScratchpadStorage = {
  load: () => {
    const stored = safeRead<Partial<Record<ScratchpadMode, string>>>(
      notesKey,
      {},
    );
    return { ...emptyNotes(), ...stored };
  },
  save: (notes) => safeWrite(notesKey, notes),
};
