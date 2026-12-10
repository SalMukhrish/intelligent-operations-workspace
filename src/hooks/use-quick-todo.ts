import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { getDayKey } from "../lib/day-cycle.mjs";
import {
  addQuickTodo,
  bringQuickTodoToToday,
  clearDoneQuickTodos,
  convertQuickTodoToTask,
  deleteQuickTodo,
  ensureQuickTodoCarryForward,
  getAllQuickTodoItems,
  getServerQuickTodoSnapshot,
  moveQuickTodoToTomorrow,
  permanentlyDeleteQuickTodo,
  purgeExpiredQuickTodos,
  restoreQuickTodo,
  selectStaleQuickTodos,
  selectTodayQuickTodos,
  selectTrashedQuickTodos,
  selectUnresolvedQuickTodos,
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
    purgeExpiredQuickTodos();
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

  const unresolvedItems = useMemo(
    () => selectUnresolvedQuickTodos(allItems, todayKey),
    [allItems, todayKey],
  );

  return {
    items,
    staleItems,
    trashedItems,
    unresolvedItems,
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
    clearDone: useCallback(() => clearDoneQuickTodos(), []),
    purge: useCallback((id: string) => permanentlyDeleteQuickTodo(id), []),
  };
}
