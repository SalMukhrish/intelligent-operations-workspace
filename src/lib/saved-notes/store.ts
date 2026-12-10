import { IOW_PUBLIC_EVENTS, IOW_PUBLIC_STORAGE } from "../storage-keys";

export type SavedNote = {
  id: string;
  title: string;
  body: string;
  spaceId: string | null;
  createdAt: string;
};

const KEY = IOW_PUBLIC_STORAGE.savedNotes;
const EVENT = IOW_PUBLIC_EVENTS.savedNotes;

let snapshot: SavedNote[] = [];
let snapshotRaw: string | null | undefined;

export const SERVER_SAVED_NOTES: SavedNote[] = [];

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT));
}

function readAll(): SavedNote[] {
  if (typeof window === "undefined") return SERVER_SAVED_NOTES;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === snapshotRaw) return snapshot;
    snapshotRaw = raw;
    if (!raw) {
      snapshot = [];
      return snapshot;
    }
    const parsed = JSON.parse(raw) as SavedNote[];
    snapshot = Array.isArray(parsed) ? parsed : [];
    return snapshot;
  } catch {
    snapshot = [];
    return snapshot;
  }
}

function write(notes: SavedNote[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(notes));
  snapshot = notes;
  snapshotRaw = localStorage.getItem(KEY);
  emit();
}

export function getSavedNotes(): SavedNote[] {
  return readAll();
}

export function createSavedNote(input: {
  title: string;
  body: string;
  spaceId?: string | null;
}): SavedNote {
  const note: SavedNote = {
    id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim().slice(0, 120),
    body: input.body.trim().slice(0, 8000),
    spaceId: input.spaceId ?? null,
    createdAt: new Date().toISOString(),
  };
  write([note, ...readAll()]);
  return note;
}
