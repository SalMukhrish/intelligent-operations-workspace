import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { getDayKey } from "../lib/day-cycle.mjs";
import {
  addQuickTodo,
  bringQuickTodoToToday,
  convertQuickTodoToTask,
  deleteQuickTodo,
  ensureQuickTodoCarryForward,
  getAllQuickTodoItems,
  getServerQuickTodoSnapshot,
  moveQuickTodoToTomorrow,
  restoreQuickTodo,
  selectStaleQuickTodos,
  selectTodayQuickTodos,
  selectTrashedQuickTodos,
  setQuickTodoDone,
  setQuickTodoKeepVisible,
  updateQuickTodo,
} from "../lib/quick-todo/store";
import { QUICK_TODO_UPDATE_EVENT } from "../lib/quick-todo/types";

function subscribe(cb: () => void) {
  window.addEventListener(QUICK_TODO_UPDATE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(QUICK_TODO_UPDATE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useQuickTodos() {
  const allItems = useSyncExternalStore(
    subscribe,
    getAllQuickTodoItems,
    getServerQuickTodoSnapshot,
  );

  const todayKey = getDayKey();

  // biome-ignore lint/correctness/useExhaustiveDependencies: rerun on local day key
  useEffect(() => {
    ensureQuickTodoCarryForward();
  }, [todayKey]);

  const items = useMemo(
    () => selectTodayQuickTodos(allItems, todayKey),
    [allItems, todayKey],
  );

  const staleItems = useMemo(
    () => selectStaleQuickTodos(allItems, todayKey),
    [allItems, todayKey],
  );

  const trashedItems = useMemo(
    () => selectTrashedQuickTodos(allItems),
    [allItems],
  );

  return {
    items,
    staleItems,
    trashedItems,
    add: useCallback((text: string) => addQuickTodo(text), []),
    update: useCallback(
      (id: string, text: string) => updateQuickTodo(id, text),
      [],
    ),
    setDone: useCallback(
      (id: string, done: boolean) => setQuickTodoDone(id, done),
      [],
    ),
    setKeepVisible: useCallback(
      (id: string, keepVisible: boolean) =>
        setQuickTodoKeepVisible(id, keepVisible),
      [],
    ),
    bringToToday: useCallback((id: string) => bringQuickTodoToToday(id), []),
    moveToTomorrow: useCallback(
      (id: string) => moveQuickTodoToTomorrow(id),
      [],
    ),
    convertToTask: useCallback((id: string) => convertQuickTodoToTask(id), []),
    remove: useCallback((id: string) => deleteQuickTodo(id), []),
    restore: useCallback((id: string) => restoreQuickTodo(id), []),
  };
}
