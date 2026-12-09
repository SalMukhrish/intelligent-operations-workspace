import type { TodoItem } from "./types";
export function isTodoItem(value: unknown): value is TodoItem;
export function createTodo(
  text: string,
  id?: string,
  createdAt?: string,
): TodoItem | null;
export function toggleTodo(items: TodoItem[], id: string): TodoItem[];
export function updateTodo(
  items: TodoItem[],
  id: string,
  text: string,
): TodoItem[];
export function removeTodo(items: TodoItem[], id: string): TodoItem[];
