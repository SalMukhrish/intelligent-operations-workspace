import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { useQuickTodos } from "../hooks/use-quick-todo";
import { useTasks } from "../hooks/use-tasks";
import { copy } from "../lib/copy";
import { formatQuickTodoDateTime } from "../lib/quick-todo/format-datetime";
import {
  QUICK_TODO_CONVERT_SUGGESTION_DAYS,
  QUICK_TODO_MAX_LENGTH,
  type QuickTodoItem,
} from "../lib/quick-todo/types";
import { daysUntilPermanentDelete } from "../lib/trash/utils";
import type { Locale } from "../lib/types";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

export interface QuickTodoProps {
  locale: Locale;
  onTypingChange?: (typing: boolean) => void;
}

function resizeTextarea(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  if (!el.value) {
    el.style.height = "";
    return;
  }
  el.style.height = `${el.scrollHeight}px`;
}

function carriedLabel(locale: Locale, count: number): string | null {
  const t = copy[locale];
  if (count <= 0) return null;
  if (count === 1) return t.todoCarriedOne as string;
  return (t.todoCarriedMany as string).replace("{count}", String(count));
}

export function QuickTodo({ locale, onTypingChange }: QuickTodoProps) {
  const t = copy[locale];
  const {
    items,
    staleItems,
    trashedItems,
    unresolvedItems,
    add,
    update,
    setDone,
    setKeepVisible,
    bringToToday,
    moveToTomorrow,
    convertToTask,
    remove,
    restore,
    clearDone,
    purge,
  } = useQuickTodos();
  const { allTasks, rolloverToTomorrow } = useTasks();
  const [eodOpen, setEodOpen] = useState(false);
  const [pendingMoveId, setPendingMoveId] = useState<string | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [editOriginal, setEditOriginal] = useState("");
  const [staleOpen, setStaleOpen] = useState(true);
  const [trashOpen, setTrashOpen] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [pendingTrash, setPendingTrash] = useState<{
    id: string;
    label?: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const editRef = useRef<HTMLTextAreaElement>(null);
  const editDraftRef = useRef(editDraft);
  const editOriginalRef = useRef(editOriginal);
  const skipBlurSaveRef = useRef(false);

  useEffect(() => {
    editDraftRef.current = editDraft;
    editOriginalRef.current = editOriginal;
  }, [editDraft, editOriginal]);

  useEffect(() => {
    if (editingId) resizeTextarea(editRef.current);
  }, [editingId]);

  useEffect(() => {
    if (!editingId) return;
    skipBlurSaveRef.current = false;
    requestAnimationFrame(() => {
      const el = editRef.current;
      if (!el) return;
      resizeTextarea(el);
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    });
  }, [editingId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function showToast(message: string) {
    setToast(message);
  }

  function startEdit(item: QuickTodoItem) {
    setEditingId(item.id);
    setEditDraft(item.text);
    setEditOriginal(item.text);
    setMenuOpenId(null);
  }

  function endEdit() {
    editDraftRef.current = "";
    editOriginalRef.current = "";
    setEditingId(null);
    setEditDraft("");
    setEditOriginal("");
  }

  function cancelEdit() {
    skipBlurSaveRef.current = true;
    endEdit();
  }

  function saveEdit(id: string) {
    if (skipBlurSaveRef.current) {
      skipBlurSaveRef.current = false;
      return;
    }
    const value = editDraftRef.current.trim();
    const original = editOriginalRef.current.trim();
    skipBlurSaveRef.current = true;
    if (!value || value === original) {
      endEdit();
      return;
    }
    update(id, value);
    endEdit();
  }

  function handleAdd() {
    const value = draft.trim();
    if (!value) return;
    add(value.slice(0, QUICK_TODO_MAX_LENGTH));
    setDraft("");
    onTypingChange?.(false);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      resizeTextarea(el);
      el.focus();
    });
  }

  function handleDraftKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAdd();
    }
  }

  function handleEditKeyDown(
    e: KeyboardEvent<HTMLTextAreaElement>,
    id: string,
  ) {
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      saveEdit(id);
    }
  }

  function requestRemove(id: string, label?: string) {
    setMenuOpenId(null);
    setPendingTrash({ id, label });
  }

  function renderItem(item: QuickTodoItem, options: { stale?: boolean } = {}) {
    const isEditing = editingId === item.id;
    const carried = carriedLabel(locale, item.rolloverCount);
    const suggestConvert =
      !item.done && item.rolloverCount >= QUICK_TODO_CONVERT_SUGGESTION_DAYS;
    const menuOpen = menuOpenId === item.id;

    return (
      <li
        key={item.id}
        className={`qt-item ${item.done ? "is-done" : ""}`}
        onContextMenu={(event) => {
          event.preventDefault();
          setMenuOpenId(item.id);
        }}
      >
        <button
          className="check-button"
          type="button"
          aria-label={
            item.done ? (t.todoUndone as string) : (t.todoDone as string)
          }
          aria-pressed={item.done}
          onClick={() => setDone(item.id, !item.done)}
        >
          <span aria-hidden="true">{item.done ? "✓" : ""}</span>
        </button>

        <div className="qt-body">
          {isEditing ? (
            <textarea
              className="qt-edit-area"
              ref={editRef}
              value={editDraft}
              maxLength={QUICK_TODO_MAX_LENGTH}
              aria-label={t.todoEdit as string}
              onFocus={() => onTypingChange?.(true)}
              onBlur={() => {
                onTypingChange?.(false);
                saveEdit(item.id);
              }}
              onChange={(e) =>
                setEditDraft(e.target.value.slice(0, QUICK_TODO_MAX_LENGTH))
              }
              onKeyDown={(e) => handleEditKeyDown(e, item.id)}
              rows={1}
            />
          ) : (
            <button
              type="button"
              className="qt-text-button"
              onClick={() => startEdit(item)}
            >
              {item.text}
            </button>
          )}

          <div className="qt-meta">
            <span>
              {(t.todoAdded as string).replace(
                "{when}",
                formatQuickTodoDateTime(item.createdAt, locale),
              )}
            </span>
            {item.done && item.completedAt ? (
              <span>
                ·{" "}
                {(t.todoCompleted as string).replace(
                  "{when}",
                  formatQuickTodoDateTime(item.completedAt, locale),
                )}
              </span>
            ) : null}
            {options.stale ? (
              <span className="qt-badge">
                {(t.todoFromDay as string).replace("{day}", item.dayKey)}
              </span>
            ) : null}
            {carried ? <span className="qt-badge">{carried}</span> : null}
            {suggestConvert ? (
              <span className="qt-hint">{t.todoConvertSuggest as string}</span>
            ) : null}
          </div>
        </div>

        {!isEditing ? (
          <div className="qt-actions">
            {!item.done ? (
              <button
                type="button"
                className={`icon-button pin ${item.keepVisible ? "is-active" : ""}`}
                aria-label={
                  item.keepVisible
                    ? (t.todoStopKeepVisible as string)
                    : (t.todoKeepVisible as string)
                }
                aria-pressed={item.keepVisible}
                onClick={() => setKeepVisible(item.id, !item.keepVisible)}
              >
                📌
              </button>
            ) : null}
            {options.stale ? (
              <button
                type="button"
                className="icon-button"
                aria-label={t.todoBringToToday as string}
                onClick={() => {
                  bringToToday(item.id);
                  showToast(t.todoBroughtToToday as string);
                }}
              >
                ↻
              </button>
            ) : null}
            <QtMenuDropdown
              open={menuOpen}
              onOpenChange={(open) => setMenuOpenId(open ? item.id : null)}
              triggerLabel={t.todoMoreActions as string}
            >
              {options.stale ? (
                <button
                  type="button"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => {
                    bringToToday(item.id);
                    showToast(t.todoBroughtToToday as string);
                    setMenuOpenId(null);
                  }}
                >
                  {t.todoBringToToday as string}
                </button>
              ) : null}
              {!item.done ? (
                <button
                  type="button"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => {
                    setKeepVisible(item.id, !item.keepVisible);
                    setMenuOpenId(null);
                  }}
                >
                  {item.keepVisible
                    ? (t.todoStopKeepVisible as string)
                    : (t.todoKeepVisible as string)}
                </button>
              ) : null}
              <button
                type="button"
                role="menuitem"
                className="menu-item"
                onClick={() => {
                  convertToTask(item.id);
                  showToast(t.todoConverted as string);
                  setMenuOpenId(null);
                }}
              >
                {t.todoConvertTask as string}
              </button>
              {!options.stale && !item.done ? (
                <button
                  type="button"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => {
                    moveToTomorrow(item.id);
                    setMenuOpenId(null);
                  }}
                >
                  {t.todoMoveTomorrow as string}
                </button>
              ) : null}
              <button
                type="button"
                role="menuitem"
                className="menu-item"
                onClick={() => startEdit(item)}
              >
                {t.todoEdit as string}
              </button>
              <button
                type="button"
                role="menuitem"
                className="menu-item menu-item-danger"
                onClick={() => requestRemove(item.id, item.text)}
              >
                {t.todoDelete as string}
              </button>
            </QtMenuDropdown>
            <button
              type="button"
              className="icon-button danger"
              aria-label={t.todoDelete as string}
              onClick={() => requestRemove(item.id, item.text)}
            >
              ×
            </button>
          </div>
        ) : null}
      </li>
    );
  }

  const openCount = items.filter((i) => !i.done).length;

  return (
    <section className="panel todo-panel" aria-labelledby="todo-heading">
      {toast ? (
        <p className="toast-banner" role="status">
          {toast}
        </p>
      ) : null}
      <header className="panel-heading">
        <div>
          <p className="eyebrow">01 / FOCUS</p>
          <h2 id="todo-heading">{t.todo as string}</h2>
          <p>{t.todoHint as string}</p>
        </div>
        <div className="heading-badges">
          <span className="count-pill">
            {openCount} {locale === "ar" ? "مفتوحة" : "open"}
          </span>
          <span className="local-pill">{t.todoLocal as string}</span>
        </div>
      </header>

      <div className="todo-composer">
        <label className="sr-only" htmlFor="new-quick-todo">
          {t.todoInputLabel as string}
        </label>
        <textarea
          id="new-quick-todo"
          ref={inputRef}
          className="todo-composer-input"
          value={draft}
          maxLength={QUICK_TODO_MAX_LENGTH}
          placeholder={t.todoPlaceholder as string}
          rows={1}
          onFocus={() => onTypingChange?.(true)}
          onBlur={() => onTypingChange?.(false)}
          onChange={(e) => {
            setDraft(e.target.value.slice(0, QUICK_TODO_MAX_LENGTH));
            requestAnimationFrame(() => resizeTextarea(inputRef.current));
          }}
          onKeyDown={handleDraftKeyDown}
        />
        <button
          className="button button-primary"
          type="button"
          disabled={!draft.trim()}
          onClick={handleAdd}
          aria-label={t.todoAdd as string}
        >
          {t.todoAdd as string}
          <span aria-hidden="true">＋</span>
        </button>
      </div>

      <ul className="todo-list qt-list">
        {items.length === 0 ? (
          <li className="empty-state">{t.todoEmpty as string}</li>
        ) : (
          items.map((item) => renderItem(item))
        )}
      </ul>

      {unresolvedItems.length > 0 ? (
        <div className="qt-eod">
          <button
            type="button"
            className="qt-stale-toggle"
            aria-expanded={eodOpen}
            onClick={() => setEodOpen((v) => !v)}
          >
            <span>{t.todoEodSection as string}</span>
            <span className="qt-badge">
              {(t.todoStaleCount as string).replace(
                "{count}",
                String(unresolvedItems.length),
              )}
            </span>
          </button>
          {eodOpen ? (
            <>
              {allTasks.some(
                (task) => task.status === "today" && task.completedAt === null,
              ) ? (
                <div className="qt-eod-tasks">
                  <p className="qt-hint">{t.todoUnfinishedTasks as string}</p>
                  <ul className="todo-list qt-list">
                    {allTasks
                      .filter(
                        (task) =>
                          task.status === "today" && task.completedAt === null,
                      )
                      .map((task) => (
                        <li key={task.id} className="qt-item">
                          <label className="qt-eod-task">
                            <input
                              type="checkbox"
                              checked={selectedTaskIds.includes(task.id)}
                              onChange={() =>
                                setSelectedTaskIds((current) =>
                                  current.includes(task.id)
                                    ? current.filter((id) => id !== task.id)
                                    : [...current, task.id],
                                )
                              }
                            />
                            <span>{task.title}</span>
                            <span className="qt-hint">
                              {t.todoRollTomorrow as string}
                            </span>
                          </label>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : null}
              <ul className="todo-list qt-list">
                {unresolvedItems.map((item) => (
                  <li key={item.id} className="qt-item">
                    <span className="qt-text-muted">{item.text}</span>
                    <div className="qt-actions">
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => setDone(item.id, true)}
                      >
                        {t.todoDone as string}
                      </button>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => setPendingMoveId(item.id)}
                      >
                        {t.todoMoveTomorrow as string}
                      </button>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => {
                          convertToTask(item.id);
                          showToast(t.todoConverted as string);
                        }}
                      >
                        {t.todoConvertTask as string}
                      </button>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => requestRemove(item.id, item.text)}
                      >
                        {t.todoDelete as string}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              {pendingMoveId ? (
                <div className="qt-eod-confirm">
                  <p>{t.todoMoveConfirm as string}</p>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      moveToTomorrow(pendingMoveId);
                      setPendingMoveId(null);
                    }}
                  >
                    {t.todoConfirm as string}
                  </button>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setPendingMoveId(null)}
                  >
                    {t.todoCancel as string}
                  </button>
                </div>
              ) : null}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  if (selectedTaskIds.length > 0) {
                    rolloverToTomorrow(selectedTaskIds);
                    setSelectedTaskIds([]);
                  }
                  clearDone();
                  setEodOpen(false);
                }}
              >
                {t.todoFinishReview as string}
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      {items.some((item) => item.done) ? (
        <button
          type="button"
          className="text-button qt-clear-done"
          onClick={() => {
            clearDone();
            showToast(t.todoClearedDone as string);
          }}
        >
          {t.todoClearDone as string}
        </button>
      ) : null}

      {staleItems.length > 0 ? (
        <div className="qt-stale">
          <button
            type="button"
            className="qt-stale-toggle"
            aria-expanded={staleOpen}
            onClick={() => setStaleOpen((v) => !v)}
          >
            <span>{t.todoStaleSection as string}</span>
            <span className="qt-badge">
              {(t.todoStaleCount as string).replace(
                "{count}",
                String(staleItems.length),
              )}
            </span>
          </button>
          {staleOpen ? (
            <ul className="todo-list qt-list">
              {staleItems.map((item) => renderItem(item, { stale: true }))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {trashedItems.length > 0 ? (
        <div className="qt-trash">
          <button
            type="button"
            className="qt-stale-toggle"
            aria-expanded={trashOpen}
            onClick={() => setTrashOpen((v) => !v)}
          >
            <span>{t.todoTrashSection as string}</span>
            <span className="qt-badge">
              {(t.todoTrashCount as string).replace(
                "{count}",
                String(trashedItems.length),
              )}
            </span>
          </button>
          {trashOpen ? (
            <ul className="todo-list qt-list">
              {trashedItems.map((item) => (
                <li key={item.id} className="qt-item qt-trash-item">
                  <span className="qt-text-muted">{item.text}</span>
                  <div className="qt-meta">
                    {item.deleteAfterAt ? (
                      <span>
                        {(t.todoTrashDaysLeft as string).replace(
                          "{days}",
                          String(daysUntilPermanentDelete(item.deleteAfterAt)),
                        )}
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => restore(item.id)}
                  >
                    {t.todoRestore as string}
                  </button>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => purge(item.id)}
                  >
                    {t.todoPurge as string}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <DeleteConfirmDialog
        locale={locale}
        open={Boolean(pendingTrash)}
        itemLabel={pendingTrash?.label}
        onCancel={() => setPendingTrash(null)}
        onConfirm={() => {
          if (pendingTrash) {
            remove(pendingTrash.id);
            showToast(t.todoTrashMoved as string);
          }
          setPendingTrash(null);
        }}
      />
    </section>
  );
}

function QtMenuDropdown({
  open,
  onOpenChange,
  triggerLabel,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="qt-menu" data-open={open || undefined}>
      <button
        type="button"
        className="icon-button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={triggerLabel}
        onClick={() => onOpenChange(!open)}
      >
        ⋯
      </button>
      {open ? (
        <div className="qt-menu-panel" role="menu">
          {children}
        </div>
      ) : null}
    </div>
  );
}
