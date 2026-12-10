import {
  clearTrashFields,
  computeTrashTimestamps,
  isActiveItem,
} from "../trash/utils";
import { TASKS_STORAGE_KEY, TASKS_UPDATE_EVENT } from "./constants";
import type { CreateTaskInput, Task, TaskStatus } from "./types";

const EMPTY_TASKS: Task[] = [];
export const SERVER_TASKS_SNAPSHOT: Task[] = EMPTY_TASKS;

let tasksSnapshot: Task[] = EMPTY_TASKS;
let tasksSnapshotRaw: string | null | undefined;
let activeTasksSnapshot: Task[] = EMPTY_TASKS;
let activeTasksSnapshotSource: Task[] | null = null;

function syncActiveTasksSnapshot(): void {
  if (tasksSnapshot === activeTasksSnapshotSource) return;
  activeTasksSnapshotSource = tasksSnapshot;
  const active = tasksSnapshot.filter(isActiveItem);
  activeTasksSnapshot = active.length === 0 ? EMPTY_TASKS : active;
}

function emitUpdate(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TASKS_UPDATE_EVENT));
}

function readAllTasksFromLocal(): Task[] {
  if (typeof window === "undefined") return EMPTY_TASKS;
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (raw === tasksSnapshotRaw) return tasksSnapshot;
    tasksSnapshotRaw = raw;
    if (!raw) {
      tasksSnapshot = EMPTY_TASKS;
      syncActiveTasksSnapshot();
      return tasksSnapshot;
    }
    const parsed = JSON.parse(raw) as Task[];
    tasksSnapshot = Array.isArray(parsed)
      ? parsed.map(normalizeTask)
      : EMPTY_TASKS;
    syncActiveTasksSnapshot();
    return tasksSnapshot;
  } catch {
    tasksSnapshot = EMPTY_TASKS;
    tasksSnapshotRaw = null;
    syncActiveTasksSnapshot();
    return tasksSnapshot;
  }
}

function writeTasks(tasks: Task[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  tasksSnapshot = tasks;
  tasksSnapshotRaw = localStorage.getItem(TASKS_STORAGE_KEY);
  activeTasksSnapshotSource = null;
  syncActiveTasksSnapshot();
  emitUpdate();
}

function generateId(): string {
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeTask(raw: Task): Task {
  return {
    ...raw,
    description: raw.description ?? "",
    spaceId: raw.spaceId ?? null,
    spaceName: raw.spaceName ?? null,
    plannedDate: raw.plannedDate ?? null,
    deletedAt: raw.deletedAt ?? null,
    deleteAfterAt: raw.deleteAfterAt ?? null,
    completedAt: raw.completedAt ?? null,
  };
}

export function getServerTasksSnapshot(): Task[] {
  return SERVER_TASKS_SNAPSHOT;
}

export function getTasks(): Task[] {
  if (typeof window === "undefined") return SERVER_TASKS_SNAPSHOT;
  readAllTasksFromLocal();
  syncActiveTasksSnapshot();
  return activeTasksSnapshot;
}

export function getTasksIncludingTrashed(): Task[] {
  return readAllTasksFromLocal().map(normalizeTask);
}

export function createTask(input: CreateTaskInput): Task {
  const now = new Date().toISOString();
  const task: Task = {
    id: generateId(),
    title: input.title.trim().slice(0, 500),
    description: input.description?.trim().slice(0, 2000) ?? "",
    status: input.status ?? "inbox",
    priority: input.priority ?? "medium",
    spaceId: input.spaceId ?? null,
    spaceName: input.spaceName ?? null,
    plannedDate: input.plannedDate ?? null,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    deleteAfterAt: null,
  };
  const tasks = readAllTasksFromLocal();
  tasks.unshift(task);
  writeTasks(tasks);
  return task;
}

export function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "description" | "status" | "priority">>,
): void {
  const tasks = readAllTasksFromLocal();
  writeTasks(
    tasks.map((t) =>
      t.id === id
        ? {
            ...t,
            ...patch,
            title: patch.title?.trim().slice(0, 500) ?? t.title,
            updatedAt: new Date().toISOString(),
          }
        : t,
    ),
  );
}

export function completeTask(id: string): void {
  const tasks = readAllTasksFromLocal();
  writeTasks(
    tasks.map((t) =>
      t.id === id
        ? {
            ...t,
            status: "done" as TaskStatus,
            completedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
        : t,
    ),
  );
}

export function uncompleteTask(id: string): void {
  const tasks = readAllTasksFromLocal();
  writeTasks(
    tasks.map((t) =>
      t.id === id
        ? {
            ...t,
            status: "today" as TaskStatus,
            completedAt: null,
            updatedAt: new Date().toISOString(),
          }
        : t,
    ),
  );
}

export function deleteTask(id: string): void {
  const tasks = readAllTasksFromLocal();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return;
  tasks[index] = { ...tasks[index], ...computeTrashTimestamps() };
  writeTasks(tasks);
}

export function rolloverTasksToTomorrow(
  ids: string[],
  tomorrowKey: string,
): void {
  const selected = new Set(ids);
  const tasks = readAllTasksFromLocal();
  writeTasks(
    tasks.map((task) =>
      selected.has(task.id)
        ? {
            ...task,
            status: "today" as const,
            plannedDate: tomorrowKey,
            updatedAt: new Date().toISOString(),
          }
        : task,
    ),
  );
}

export function restoreTask(id: string): boolean {
  const tasks = readAllTasksFromLocal();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1 || !tasks[index].deletedAt) return false;
  tasks[index] = { ...tasks[index], ...clearTrashFields() };
  writeTasks(tasks);
  return true;
}
