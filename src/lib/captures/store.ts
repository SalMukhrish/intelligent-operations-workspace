import { IOW_PUBLIC_EVENTS, IOW_PUBLIC_STORAGE } from "../storage-keys";

export type CaptureKind = "text-note" | "table";

export type CaptureItem = {
  id: string;
  kind: CaptureKind;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  linkedNotebook?: boolean;
  spaceId?: string | null;
  spaceName?: string | null;
};

const KEY = IOW_PUBLIC_STORAGE.captures;
const EVENT = IOW_PUBLIC_EVENTS.captures;

let snapshot: CaptureItem[] = [];
let snapshotRaw: string | null | undefined;

export const SERVER_CAPTURES: CaptureItem[] = [];

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT));
}

function readAll(): CaptureItem[] {
  if (typeof window === "undefined") return SERVER_CAPTURES;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === snapshotRaw) return snapshot;
    snapshotRaw = raw;
    if (!raw) {
      snapshot = [];
      return snapshot;
    }
    const parsed = JSON.parse(raw) as CaptureItem[];
    snapshot = Array.isArray(parsed) ? parsed : [];
    return snapshot;
  } catch {
    snapshot = [];
    return snapshot;
  }
}

function write(items: CaptureItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items));
  snapshot = items;
  snapshotRaw = localStorage.getItem(KEY);
  emit();
}

export function getCaptures(): CaptureItem[] {
  return readAll();
}

export function addCapture(input: {
  kind: CaptureKind;
  title: string;
  content: string;
  spaceId?: string | null;
  spaceName?: string | null;
}): CaptureItem {
  const now = new Date().toISOString();
  const item: CaptureItem = {
    id: `cap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind: input.kind,
    title: input.title.trim().slice(0, 120) || "Capture",
    content: input.content.trim().slice(0, 16000),
    createdAt: now,
    updatedAt: now,
    spaceId: input.spaceId ?? null,
    spaceName: input.spaceName ?? null,
  };
  write([item, ...readAll()]);
  return item;
}

export function saveOrUpdateNotebookCapture(
  content: string,
  linkedId?: string | null,
  context?: { spaceId?: string | null; spaceName?: string | null },
): CaptureItem {
  const trimmed = content.trim();
  const now = new Date().toISOString();
  const items = readAll();
  if (linkedId) {
    const index = items.findIndex((row) => row.id === linkedId);
    if (index >= 0) {
      const next = {
        ...items[index],
        content: trimmed.slice(0, 16000),
        updatedAt: now,
        linkedNotebook: true,
        spaceId: context?.spaceId ?? items[index].spaceId ?? null,
        spaceName: context?.spaceName ?? items[index].spaceName ?? null,
      };
      const copy = [...items];
      copy[index] = next;
      write(copy);
      return next;
    }
  }
  const existing = items.find((row) => row.linkedNotebook);
  if (existing) {
    return saveOrUpdateNotebookCapture(trimmed, existing.id, context);
  }
  const item: CaptureItem = {
    id: `cap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind: "text-note",
    title: trimmed.split("\n")[0]?.slice(0, 80) || "Notebook capture",
    content: trimmed.slice(0, 16000),
    createdAt: now,
    updatedAt: now,
    linkedNotebook: true,
    spaceId: context?.spaceId ?? null,
    spaceName: context?.spaceName ?? null,
  };
  write([item, ...items]);
  return item;
}

export function removeCapture(id: string): void {
  write(readAll().filter((row) => row.id !== id));
}
