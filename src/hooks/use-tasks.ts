import { useCallback, useSyncExternalStore } from "react";
import { getTomorrowDateKey } from "../lib/day-cycle.mjs";
import { TASKS_UPDATE_EVENT } from "../lib/tasks/constants";
import {
  completeTask,
  createTask,
  deleteTask,
  getServerTasksSnapshot,
  getTasks,
  rolloverTasksToTomorrow,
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
      (
        title: string,
        context?: { spaceId?: string | null; spaceName?: string | null },
      ) =>
        createTask({
          title,
          status: "today",
          priority: "medium",
          spaceId: context?.spaceId ?? null,
          spaceName: context?.spaceName ?? null,
        }),
      [],
    ),
    rolloverToTomorrow: useCallback(
      (ids: string[]) => rolloverTasksToTomorrow(ids, getTomorrowDateKey()),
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
