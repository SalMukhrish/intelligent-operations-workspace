import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { copy } from "../lib/copy";
import { browserTodoStorage } from "../lib/storage";
import {
  createTodo,
  removeTodo,
  toggleTodo,
  updateTodo,
} from "../lib/todo-state.mjs";
import type { Locale, TodoItem, TodoStorage } from "../lib/types";

export interface QuickTodoProps {
  locale: Locale;
  storage?: TodoStorage;
  onTypingChange?: (typing: boolean) => void;
}

export function QuickTodo({
  locale,
  storage = browserTodoStorage,
  onTypingChange,
}: QuickTodoProps) {
  const t = copy[locale];
  const [items, setItems] = useState<TodoItem[]>(() => storage.load());
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const editInput = useRef<HTMLInputElement>(null);

  useEffect(() => storage.save(items), [items, storage]);
  useEffect(() => {
    if (editing) editInput.current?.focus();
  }, [editing]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const item = createTodo(draft);
    if (!item) return;
    setItems((current) => [item, ...current]);
    setDraft("");
    onTypingChange?.(false);
  }

  function saveEdit(id: string) {
    const text = editDraft.trim().slice(0, 500);
    if (text) setItems((current) => updateTodo(current, id, text));
    setEditing(null);
    setEditDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, id?: string) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing && id) {
      event.preventDefault();
      saveEdit(id);
    }
    if (event.key === "Escape" && id) {
      setEditing(null);
      setEditDraft("");
    }
  }

  return (
    <section className="panel todo-panel" aria-labelledby="todo-heading">
      <header className="panel-heading">
        <div>
          <p className="eyebrow">01 / FOCUS</p>
          <h2 id="todo-heading">{t.todo as string}</h2>
          <p>{t.todoHint as string}</p>
        </div>
        <span className="count-pill">
          {items.filter((item) => !item.done).length}{" "}
          {locale === "ar" ? "مفتوحة" : "open"}
        </span>
      </header>
      <form
        className="todo-form"
        onSubmit={addTask}
        aria-labelledby="todo-heading"
      >
        <label className="sr-only" htmlFor="new-task">
          {t.todoLabel as string}
        </label>
        <input
          id="new-task"
          name="task"
          maxLength={500}
          value={draft}
          placeholder={t.todoPlaceholder as string}
          onFocus={() => onTypingChange?.(true)}
          onBlur={() => onTypingChange?.(false)}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="button button-primary" type="submit">
          {t.add as string}
          <span aria-hidden="true">＋</span>
        </button>
      </form>
      {items.length === 0 ? (
        <p className="empty-state">{t.empty as string}</p>
      ) : (
        <ul className="todo-list">
          {items.map((item) => (
            <li
              className={`todo-row ${item.done ? "is-done" : ""}`}
              key={item.id}
            >
              <button
                className="check-button"
                type="button"
                aria-label={
                  item.done ? (t.reopen as string) : (t.complete as string)
                }
                aria-pressed={item.done}
                onClick={() =>
                  setItems((current) => toggleTodo(current, item.id))
                }
              >
                <span aria-hidden="true">{item.done ? "✓" : ""}</span>
              </button>
              {editing === item.id ? (
                <input
                  className="edit-input"
                  aria-label={t.edit as string}
                  ref={editInput}
                  value={editDraft}
                  onFocus={() => onTypingChange?.(true)}
                  onBlur={() => onTypingChange?.(false)}
                  onChange={(event) => setEditDraft(event.target.value)}
                  onKeyDown={(event) => handleKeyDown(event, item.id)}
                />
              ) : (
                <span className="todo-text">{item.text}</span>
              )}
              {editing === item.id ? (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => saveEdit(item.id)}
                >
                  {t.save as string}
                </button>
              ) : (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => {
                    setEditing(item.id);
                    setEditDraft(item.text);
                  }}
                >
                  {t.edit as string}
                </button>
              )}
              <button
                className="icon-button danger"
                type="button"
                aria-label={`${t.remove as string}: ${item.text}`}
                onClick={() =>
                  setItems((current) => removeTodo(current, item.id))
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
