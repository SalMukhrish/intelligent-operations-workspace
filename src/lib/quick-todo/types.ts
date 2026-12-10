import { IOW_PUBLIC_EVENTS, IOW_PUBLIC_STORAGE } from "../storage-keys";
import type { SoftDeleteFields } from "../trash/types";

export const QUICK_TODO_STORAGE_KEY = IOW_PUBLIC_STORAGE.quickTodos;
export const QUICK_TODO_UPDATE_EVENT = IOW_PUBLIC_EVENTS.quickTodos;

export interface QuickTodoItem extends SoftDeleteFields {
  id: string;
  text: string;
  done: boolean;
  dayKey: string;
  createdAt: string;
  completedAt: string | null;
  keepVisible: boolean;
  rolloverCount: number;
  lastRolledDayKey: string | null;
}

export interface QuickTodoData {
  dayKey: string;
  items: QuickTodoItem[];
}

export const EMPTY_QUICK_TODOS: QuickTodoItem[] = [];
export const QUICK_TODO_MAX_LENGTH = 500;
export const QUICK_TODO_CONVERT_SUGGESTION_DAYS = 3;
