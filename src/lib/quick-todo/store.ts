import {
  daysBetweenLocalDayKeys,
  getDayKey,
  getTomorrowDateKey,
} from "../day-cycle.mjs";
import { createTask } from "../tasks/store";
import {
  clearTrashFields,
  computeTrashTimestamps,
  isActiveItem,
} from "../trash/utils";
import { normalizeQuickTodoItem, normalizeQuickTodoItems } from "./normalize";
import {
  EMPTY_QUICK_TODOS,
  QUICK_TODO_STORAGE_KEY,
  QUICK_TODO_UPDATE_EVENT,
  type QuickTodoData,
  type QuickTodoItem,
} from "./types";

export const SERVER_QUICK_TODO_SNAPSHOT: QuickTodoItem[] = EMPTY_QUICK_TODOS;

let snapshot: QuickTodoItem[] = SERVER_QUICK_TODO_SNAPSHOT;
let snapshotRaw: string | null | undefined;
let activeQuickTodosSnapshot: QuickTodoItem[] = SERVER_QUICK_TODO_SNAPSHOT;
let activeQuickTodosSnapshotSource: QuickTodoItem[] | null = null;
let carryForwardAppliedForDay: string | null = null;

function syncActiveQuickTodosSnapshot(): void {
  if (snapshot === activeQuickTodosSnapshotSource) return;
  activeQuickTodosSnapshotSource = snapshot;
  const active = snapshot.filter(isActiveItem);
  activeQuickTodosSnapshot =
    active.length === 0 ? SERVER_QUICK_TODO_SNAPSHOT : active;
}

function readData(): QuickTodoData {
  if (typeof window === "undefined") {
    return { dayKey: getDayKey(), items: [] };
  }
  try {
    const raw = localStorage.getItem(QUICK_TODO_STORAGE_KEY);
    if (!raw) return { dayKey: getDayKey(), items: [] };
    const parsed = JSON.parse(raw) as QuickTodoData;
    return {
      dayKey: parsed.dayKey ?? getDayKey(),
      items: normalizeQuickTodoItems(parsed.items),
    };
  } catch {
    return { dayKey: getDayKey(), items: [] };
  }
}

function readAllQuickTodosFromLocal(): QuickTodoItem[] {
  try {
    const raw = localStorage.getItem(QUICK_TODO_STORAGE_KEY);
    if (raw === snapshotRaw) return snapshot;
    snapshotRaw = raw;
    const data = readData();
    snapshot = data.items;
    activeQuickTodosSnapshotSource = null;
    syncActiveQuickTodosSnapshot();
    return snapshot;
  } catch {
    snapshot = EMPTY_QUICK_TODOS;
    activeQuickTodosSnapshotSource = null;
    syncActiveQuickTodosSnapshot();
    return snapshot;
  }
}

function emit(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(QUICK_TODO_UPDATE_EVENT));
}

function writeData(data: QuickTodoData): void {
  if (typeof window === "undefined") return;
  const normalized: QuickTodoData = {
    dayKey: data.dayKey || getDayKey(),
    items: normalizeQuickTodoItems(data.items),
  };
  localStorage.setItem(QUICK_TODO_STORAGE_KEY, JSON.stringify(normalized));
  snapshotRaw = localStorage.getItem(QUICK_TODO_STORAGE_KEY);
  snapshot = normalized.items;
  activeQuickTodosSnapshotSource = null;
  syncActiveQuickTodosSnapshot();
  emit();
}

function generateId(): string {
  return `qt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function applyKeepVisibleCarryForward(
  items: QuickTodoItem[],
  today: string,
): { items: QuickTodoItem[]; changed: boolean } {
  let changed = false;
  const next = items.map((raw) => {
    const item = normalizeQuickTodoItem(raw);
    if (!isActiveItem(item) || item.done || !item.keepVisible) {
      return item;
    }
    if (item.dayKey >= today) return item;
    if (item.lastRolledDayKey === today) {
      if (item.dayKey !== today) {
        changed = true;
        return { ...item, dayKey: today };
      }
      return item;
    }
    const delta = daysBetweenLocalDayKeys(item.dayKey, today);
    if (delta <= 0) return item;
    changed = true;
    return {
      ...item,
      dayKey: today,
      rolloverCount: item.rolloverCount + delta,
      lastRolledDayKey: today,
    };
  });
  return { items: next, changed };
}

export function ensureQuickTodoCarryForward(): void {
  if (typeof window === "undefined") return;
  const today = getDayKey();
  if (carryForwardAppliedForDay === today) return;
  const data = readData();
  const { items, changed } = applyKeepVisibleCarryForward(data.items, today);
  carryForwardAppliedForDay = today;
  if (changed) writeData({ dayKey: today, items });
}

export function getServerQuickTodoSnapshot(): QuickTodoItem[] {
  return SERVER_QUICK_TODO_SNAPSHOT;
}

export function getQuickTodoSnapshot(): QuickTodoItem[] {
  if (typeof window === "undefined") return SERVER_QUICK_TODO_SNAPSHOT;
  readAllQuickTodosFromLocal();
  syncActiveQuickTodosSnapshot();
  return activeQuickTodosSnapshot;
}

/** Full list including trashed rows — for selectors and trash UI. */
export function getAllQuickTodoItems(): QuickTodoItem[] {
  if (typeof window === "undefined") return SERVER_QUICK_TODO_SNAPSHOT;
  return readAllQuickTodosFromLocal();
}

export function selectTodayQuickTodos(
  items: readonly QuickTodoItem[],
  todayKey: string,
): QuickTodoItem[] {
  return items.filter((item) => item.dayKey === todayKey && isActiveItem(item));
}

export function selectStaleQuickTodos(
  items: readonly QuickTodoItem[],
  todayKey: string,
): QuickTodoItem[] {
  return items.filter(
    (item) => isActiveItem(item) && !item.done && item.dayKey < todayKey,
  );
}

export function selectTrashedQuickTodos(
  items: readonly QuickTodoItem[],
): QuickTodoItem[] {
  return items.filter((item) => !isActiveItem(item));
}

export function addQuickTodo(text: string): QuickTodoItem {
  const trimmed = text.trim().slice(0, 500);
  const item = normalizeQuickTodoItem({
    id: generateId(),
    text: trimmed,
    done: false,
    dayKey: getDayKey(),
    createdAt: new Date().toISOString(),
    completedAt: null,
    keepVisible: false,
    rolloverCount: 0,
    lastRolledDayKey: null,
  });
  const data = readData();
  data.dayKey = getDayKey();
  data.items = [item, ...data.items];
  writeData(data);
  return item;
}

export function updateQuickTodo(id: string, text: string): void {
  const data = readData();
  data.items = data.items.map((item) =>
    item.id === id ? { ...item, text: text.trim().slice(0, 500) } : item,
  );
  writeData(data);
}

export function setQuickTodoDone(id: string, done: boolean): void {
  const data = readData();
  data.items = data.items.map((item) => {
    if (item.id !== id) return item;
    if (done) {
      return {
        ...item,
        done: true,
        keepVisible: false,
        completedAt: new Date().toISOString(),
      };
    }
    return { ...item, done: false, completedAt: null };
  });
  writeData(data);
}

export function setQuickTodoKeepVisible(
  id: string,
  keepVisible: boolean,
): void {
  const today = getDayKey();
  const data = readData();
  data.items = data.items.map((item) => {
    if (item.id !== id) return item;
    const next = { ...item, keepVisible };
    if (keepVisible && !item.done && item.dayKey < today) {
      const delta = daysBetweenLocalDayKeys(item.dayKey, today);
      return {
        ...next,
        dayKey: today,
        rolloverCount: item.rolloverCount + Math.max(delta, 0),
        lastRolledDayKey: today,
      };
    }
    return next;
  });
  writeData(data);
}

export function bringQuickTodoToToday(id: string): void {
  const today = getDayKey();
  const data = readData();
  data.items = data.items.map((item) =>
    item.id === id ? { ...item, dayKey: today, done: false } : item,
  );
  data.dayKey = today;
  writeData(data);
}

export function deleteQuickTodo(id: string): void {
  const data = readData();
  const index = data.items.findIndex((item) => item.id === id);
  if (index === -1) return;
  data.items[index] = { ...data.items[index], ...computeTrashTimestamps() };
  writeData(data);
}

export function restoreQuickTodo(id: string): boolean {
  const data = readData();
  const index = data.items.findIndex((item) => item.id === id);
  if (index === -1 || !data.items[index].deletedAt) return false;
  data.items[index] = { ...data.items[index], ...clearTrashFields() };
  writeData(data);
  return true;
}

export function moveQuickTodoToTomorrow(id: string): void {
  const tomorrow = getTomorrowDateKey();
  const data = readData();
  data.items = data.items.map((item) =>
    item.id === id
      ? {
          ...item,
          dayKey: tomorrow,
          done: false,
          lastRolledDayKey: null,
        }
      : item,
  );
  writeData(data);
}

export function convertQuickTodoToTask(id: string): void {
  const data = readData();
  const item = data.items.find((i) => i.id === id);
  if (!item) return;
  createTask({ title: item.text, status: "today" });
  data.items = data.items.filter((i) => i.id !== id);
  writeData(data);
}

export function clearDoneQuickTodos(): void {
  const data = readData();
  data.items = data.items.filter((item) => !item.done);
  writeData(data);
}

export function purgeExpiredQuickTodos(now = new Date()): void {
  const data = readData();
  const next = data.items.filter((item) => {
    if (!item.deletedAt || !item.deleteAfterAt) return true;
    return new Date(item.deleteAfterAt).getTime() > now.getTime();
  });
  if (next.length !== data.items.length) writeData({ ...data, items: next });
}

export function permanentlyDeleteQuickTodo(id: string): void {
  const data = readData();
  data.items = data.items.filter((item) => item.id !== id);
  writeData(data);
}

export function selectUnresolvedQuickTodos(
  items: readonly QuickTodoItem[],
  todayKey: string,
): QuickTodoItem[] {
  return items.filter(
    (item) => item.dayKey === todayKey && !item.done && isActiveItem(item),
  );
}
