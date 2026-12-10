import { useCallback, useSyncExternalStore } from "react";
import { TASKS_UPDATE_EVENT } from "../lib/tasks/constants";
import {
  completeTask,
  createTask,
  deleteTask,
  getServerTasksSnapshot,
  getTasks,
  uncompleteTask,
  updateTask,
} from "../lib/tasks/store";

function subscribe(cb: () => void) {
  window.addEventListener(TASKS_UPDATE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(TASKS_UPDATE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useTasks() {
  const allTasks = useSyncExternalStore(
    subscribe,
    getTasks,
    getServerTasksSnapshot,
  );

  return {
    allTasks,
    create: useCallback(
      (title: string) =>
        createTask({ title, status: "today", priority: "medium" }),
      [],
    ),
    complete: useCallback((id: string) => completeTask(id), []),
    uncomplete: useCallback((id: string) => uncompleteTask(id), []),
    update: useCallback(
      (id: string, patch: { title?: string }) => updateTask(id, patch),
      [],
    ),
    remove: useCallback((id: string) => deleteTask(id), []),
  };
}
