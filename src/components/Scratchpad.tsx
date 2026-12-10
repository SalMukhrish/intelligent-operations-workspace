import {
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useScratchpad } from "../hooks/use-scratchpad";
import { useScratchpadSuite } from "../hooks/use-scratchpad-suite";
import { useScratchpadTable } from "../hooks/use-scratchpad-table";
import { useScratchpadWorkspacePrefs } from "../hooks/use-scratchpad-workspace-prefs";
import { useTasks } from "../hooks/use-tasks";
import { copy } from "../lib/copy";
import { selectScratchpadActionItems } from "../lib/scratchpad/action-items";
import {
  focusScratchpadOutlineTarget,
  parseScratchpadOutline,
  type ScratchpadOutlineItem,
} from "../lib/scratchpad/outline";
import {
  createQuickTodoFromScratchpadSelection,
  createTaskFromScratchpadSelection,
  saveSelectionAsLocalNote,
} from "../lib/scratchpad/selection-actions";
import {
  DEFAULT_SCRATCHPAD_TABLE,
  setScratchpadTable,
} from "../lib/scratchpad/table-store";
import type {
  ScratchpadSplitPane,
  ScratchpadSurfaceMode,
} from "../lib/scratchpad/workspace-prefs";
import type { Task } from "../lib/tasks/types";
import type { Locale, ScratchpadMode } from "../lib/types";
import { SCRATCHPAD_MODES } from "../lib/types";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

const MIN_SELECTION_CHARS = 2;
const SPLIT_PANES: ScratchpadSplitPane[] = [
  "notebook",
  "lined",
  "bullets",
  "table",
  "tasks",
];

export interface ScratchpadProps {
  locale: Locale;
  onTypingChange?: (typing: boolean) => void;
}

export function Scratchpad({ locale, onTypingChange }: ScratchpadProps) {
  const t = copy[locale];
  const modes = t.modes as Record<ScratchpadMode, string>;
  const { text, lastLocalSaveContent, setText, markLocalSaved, clear } =
    useScratchpad();
  const { linedText, bulletsText, setLinedText, setBulletsText } =
    useScratchpadSuite();
  const { prefs, setPrefs } = useScratchpadWorkspacePrefs();
  const { allTasks, create, complete, uncomplete, update, remove } = useTasks();
  const tableApi = useScratchpadTable();

  const surfaceMode = prefs.mode;
  const notebookRef = useRef<HTMLTextAreaElement>(null);
  const linedRef = useRef<HTMLTextAreaElement>(null);
  const bulletsRef = useRef<HTMLTextAreaElement>(null);

  const [selection, setSelection] = useState<{
    text: string;
    start: number;
    end: number;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingTrash, setPendingTrash] = useState<{
    id: string;
    label?: string;
  } | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskDraft, setTaskDraft] = useState("");
  const [inlineTask, setInlineTask] = useState("");

  const trimmed = text.trim();
  const localSavedTrimmed = (lastLocalSaveContent ?? "").trim();
  const isLocallyDirty = trimmed.length > 0 && trimmed !== localSavedTrimmed;

  const actionItems = useMemo(
    () => selectScratchpadActionItems(allTasks, 10),
    [allTasks],
  );

  const outlineItems = useMemo(() => parseScratchpadOutline(text), [text]);

  const selectionVisible =
    Boolean(selection?.text) &&
    (selection?.text.trim().length ?? 0) >= MIN_SELECTION_CHARS;

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function showToast(message: string) {
    setToast(message);
  }

  function changeMode(next: ScratchpadSurfaceMode) {
    setPrefs({ mode: next });
    requestAnimationFrame(() =>
      document.getElementById(`scratch-tab-${next}`)?.focus(),
    );
  }

  function moveTab(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next = index;
    const direction = locale === "ar" ? -1 : 1;
    if (event.key === "ArrowRight") next += direction;
    else if (event.key === "ArrowLeft") next -= direction;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = SCRATCHPAD_MODES.length - 1;
    else return;
    event.preventDefault();
    changeMode(
      SCRATCHPAD_MODES[
        (next + SCRATCHPAD_MODES.length) % SCRATCHPAD_MODES.length
      ],
    );
  }

  function syncSelectionFromEditor(el: HTMLTextAreaElement | null) {
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) {
      setSelection(null);
      return;
    }
    const selected = el.value.slice(start, end);
    if (selected.trim().length < MIN_SELECTION_CHARS) {
      setSelection(null);
      return;
    }
    setSelection({ text: selected, start, end });
  }

  function handleBulletsKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    const el = bulletsRef.current;
    if (!el) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const before = bulletsText.slice(0, start);
      const after = bulletsText.slice(end);
      const lineStart = before.lastIndexOf("\n") + 1;
      const currentLine = before.slice(lineStart);
      const indentMatch = currentLine.match(/^(\s*)/);
      const indent = indentMatch?.[1] ?? "";
      const insert = `\n${indent}- `;
      const next = before + insert + after;
      setBulletsText(next);
      requestAnimationFrame(() => {
        const pos = start + insert.length;
        el.selectionStart = pos;
        el.selectionEnd = pos;
      });
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const before = bulletsText.slice(0, start);
      const lineStart = before.lastIndexOf("\n") + 1;
      if (e.shiftKey) {
        const lineEnd = bulletsText.indexOf("\n", lineStart);
        const currentLine =
          lineEnd === -1
            ? bulletsText.slice(lineStart)
            : bulletsText.slice(lineStart, lineEnd);
        const rest = lineEnd === -1 ? "" : bulletsText.slice(lineEnd);
        if (currentLine.startsWith("  ")) {
          const rebuilt =
            bulletsText.slice(0, lineStart) + currentLine.slice(2) + rest;
          setBulletsText(rebuilt);
          requestAnimationFrame(() => {
            el.selectionStart = Math.max(lineStart, start - 2);
            el.selectionEnd = Math.max(lineStart, end - 2);
          });
        }
      } else {
        const rebuilt = `${bulletsText.slice(0, lineStart)}  ${bulletsText.slice(lineStart)}`;
        setBulletsText(rebuilt);
        requestAnimationFrame(() => {
          el.selectionStart = start + 2;
          el.selectionEnd = end + 2;
        });
      }
    }
  }

  function handleLocalSave() {
    if (surfaceMode === "notebook" && trimmed) {
      markLocalSaved(trimmed);
      showToast(t.scratchSaved as string);
      return;
    }
    if (
      surfaceMode === "lined" ||
      surfaceMode === "bullets" ||
      surfaceMode === "table" ||
      surfaceMode === "split"
    ) {
      showToast(t.scratchSaved as string);
    }
  }

  function handleClear() {
    if (surfaceMode === "notebook") clear();
    else if (surfaceMode === "lined") setLinedText("");
    else if (surfaceMode === "bullets") setBulletsText("");
    else if (surfaceMode === "table") {
      setScratchpadTable(structuredClone(DEFAULT_SCRATCHPAD_TABLE));
    } else if (surfaceMode === "split") {
      for (const pane of [prefs.splitTop, prefs.splitBottom] as const) {
        if (pane === "notebook") clear();
        if (pane === "lined") setLinedText("");
        if (pane === "bullets") setBulletsText("");
        if (pane === "table") {
          setScratchpadTable(structuredClone(DEFAULT_SCRATCHPAD_TABLE));
        }
      }
    }
    setSelection(null);
    showToast(t.scratchCleared as string);
  }

  function handleOutlineNavigate(item: ScratchpadOutlineItem) {
    const el = notebookRef.current;
    if (!el) return;
    focusScratchpadOutlineTarget(el, item);
    setSelection(null);
  }

  function renderTextSurface(
    mode: "notebook" | "lined" | "bullets",
    options?: { compact?: boolean },
  ) {
    const isNotebook = mode === "notebook";
    const value = isNotebook
      ? text
      : mode === "lined"
        ? linedText
        : bulletsText;
    const setValue = isNotebook
      ? setText
      : mode === "lined"
        ? setLinedText
        : setBulletsText;
    const ref = isNotebook
      ? notebookRef
      : mode === "lined"
        ? linedRef
        : bulletsRef;

    return (
      <textarea
        ref={ref}
        id={isNotebook ? "scratch-note" : undefined}
        className={`scratch-editor mode-${mode} ${options?.compact ? "compact" : ""}`}
        value={value}
        dir="auto"
        rows={options?.compact ? 6 : 10}
        aria-label={t.noteLabel as string}
        spellCheck
        onFocus={() => onTypingChange?.(true)}
        onBlur={() => onTypingChange?.(false)}
        onChange={(event) => setValue(event.target.value)}
        onKeyUp={() => syncSelectionFromEditor(ref.current)}
        onMouseUp={() => syncSelectionFromEditor(ref.current)}
        onSelect={() => syncSelectionFromEditor(ref.current)}
        onKeyDown={mode === "bullets" ? handleBulletsKeyDown : undefined}
        placeholder={
          locale === "ar"
            ? "دوّن فكرة أو خطوة تالية…"
            : "Capture an idea or next step…"
        }
      />
    );
  }

  function renderTableSurface(compact?: boolean) {
    const {
      table,
      setCell,
      setHeader,
      addRow,
      removeRow,
      addColumn,
      removeColumn,
    } = tableApi;
    const displayRows = table.rows;
    const displayCols = table.columns;

    return (
      <div className={`scratch-table-wrap ${compact ? "compact" : ""}`}>
        <div className="scratch-table-toolbar">
          <button
            type="button"
            className="button button-sm"
            onClick={() => addRow()}
          >
            {t.scratchTableAddRow as string}
          </button>
          <button
            type="button"
            className="button button-sm"
            onClick={() => addColumn()}
          >
            {t.scratchTableAddCol as string}
          </button>
          <span className="table-dim">
            {table.rows.length}×{table.columns.length}
          </span>
        </div>
        <div className="scratch-table-scroll">
          <table className="scratch-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                {displayCols.map((col, colIndex) => (
                  <th key={col} scope="col">
                    <input
                      className="table-header-input"
                      value={col}
                      aria-label={`${col}`}
                      onChange={(e) => setHeader(colIndex, e.target.value)}
                    />
                    <button
                      type="button"
                      className="table-remove"
                      aria-label={t.scratchTableRemoveCol as string}
                      onClick={() => removeColumn(colIndex)}
                    >
                      −
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row, rowIndex) => (
                <tr key={`row-${row.join("-")}-${rowIndex}`}>
                  <th scope="row">
                    <span>{rowIndex + 1}</span>
                    <button
                      type="button"
                      className="table-remove"
                      aria-label={t.scratchTableRemoveRow as string}
                      onClick={() => removeRow(rowIndex)}
                    >
                      −
                    </button>
                  </th>
                  {row.map((cell, colIndex) => (
                    <td key={`c-${rowIndex}-${colIndex}`}>
                      <input
                        value={cell}
                        onChange={(e) =>
                          setCell(rowIndex, colIndex, e.target.value)
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function renderTasksSurface(expanded?: boolean) {
    return (
      <div className={`scratch-tasks ${expanded ? "expanded" : ""}`}>
        <h3 className="scratch-tasks-title">
          {t.scratchActionItems as string}
        </h3>
        <form
          className="scratch-task-add"
          onSubmit={(event) => {
            event.preventDefault();
            const title = inlineTask.trim();
            if (!title) return;
            create(title);
            setInlineTask("");
            showToast(t.scratchTaskCreated as string);
          }}
        >
          <input
            value={inlineTask}
            placeholder={t.scratchAddTask as string}
            onChange={(e) => setInlineTask(e.target.value)}
          />
          <button type="submit" className="button button-sm">
            +
          </button>
        </form>
        <ul className="scratch-task-list">
          {actionItems.map((task) => (
            <ScratchpadTaskRow
              key={task.id}
              task={task}
              locale={locale}
              editing={editingTaskId === task.id}
              editTitle={taskDraft}
              onStartEdit={() => {
                setEditingTaskId(task.id);
                setTaskDraft(task.title);
              }}
              onEditChange={setTaskDraft}
              onEditSave={() => {
                if (taskDraft.trim())
                  update(task.id, { title: taskDraft.trim() });
                setEditingTaskId(null);
              }}
              onToggle={() =>
                task.status === "done" ? uncomplete(task.id) : complete(task.id)
              }
              onDelete={() =>
                setPendingTrash({ id: task.id, label: task.title })
              }
            />
          ))}
        </ul>
      </div>
    );
  }

  function renderPane(pane: ScratchpadSplitPane, compact?: boolean) {
    if (pane === "notebook") return renderTextSurface("notebook", { compact });
    if (pane === "lined") return renderTextSurface("lined", { compact });
    if (pane === "bullets") return renderTextSurface("bullets", { compact });
    if (pane === "table") return renderTableSurface(compact);
    return renderTasksSurface(compact);
  }

  function renderSurface() {
    if (surfaceMode === "split") {
      return (
        <div className="scratch-split">
          <div className="scratch-split-controls">
            <label>
              {t.scratchSplitTop as string}
              <select
                value={prefs.splitTop}
                onChange={(e) =>
                  setPrefs({
                    splitTop: e.target.value as ScratchpadSplitPane,
                  })
                }
              >
                {SPLIT_PANES.map((pane) => (
                  <option key={pane} value={pane}>
                    {modes[pane as ScratchpadMode]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t.scratchSplitBottom as string}
              <select
                value={prefs.splitBottom}
                onChange={(e) =>
                  setPrefs({
                    splitBottom: e.target.value as ScratchpadSplitPane,
                  })
                }
              >
                {SPLIT_PANES.map((pane) => (
                  <option key={pane} value={pane}>
                    {modes[pane as ScratchpadMode]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="scratch-split-panes">
            <div className="scratch-split-pane">
              {renderPane(prefs.splitTop, true)}
            </div>
            <div className="scratch-split-pane">
              {renderPane(prefs.splitBottom, true)}
            </div>
          </div>
        </div>
      );
    }
    if (surfaceMode === "table") return renderTableSurface();
    if (surfaceMode === "tasks") return renderTasksSurface(true);
    if (surfaceMode === "lined") return renderTextSurface("lined");
    if (surfaceMode === "bullets") return renderTextSurface("bullets");
    return renderTextSurface("notebook");
  }

  const statusLabel = isLocallyDirty
    ? (t.scratchDirty as string)
    : (t.scratchSaved as string);

  return (
    <section className="panel scratch-panel" aria-labelledby="scratch-heading">
      {toast ? (
        <p className="toast-banner" role="status">
          {toast}
        </p>
      ) : null}
      <header className="panel-heading">
        <div>
          <p className="eyebrow">02 / CAPTURE</p>
          <h2 id="scratch-heading">{t.scratchpad as string}</h2>
          <p>{t.scratchHint as string}</p>
        </div>
        <span className={`saved-label ${isLocallyDirty ? "is-dirty" : ""}`}>
          <i aria-hidden="true" />
          {statusLabel}
        </span>
      </header>

      {selectionVisible && selection ? (
        <div
          className="selection-toolbar"
          role="toolbar"
          aria-label={t.scratchSelectionToolbar as string}
        >
          <p className="selection-preview" title={selection.text}>
            {selection.text.trim().slice(0, 80)}
          </p>
          <div className="selection-actions">
            <button
              type="button"
              className="button button-sm"
              onClick={() => {
                createTaskFromScratchpadSelection({
                  selectedText: selection.text,
                });
                showToast(t.scratchTaskCreated as string);
              }}
            >
              {t.scratchCreateTask as string}
            </button>
            <button
              type="button"
              className="button button-sm"
              onClick={() => {
                createQuickTodoFromScratchpadSelection(selection.text);
                showToast(t.scratchQuickTodoCreated as string);
              }}
            >
              {t.scratchCreateQuickTodo as string}
            </button>
            <button
              type="button"
              className="button button-sm"
              onClick={() => {
                saveSelectionAsLocalNote(selection.text);
                showToast(t.scratchNoteSaved as string);
              }}
            >
              {t.scratchSaveNote as string}
            </button>
          </div>
        </div>
      ) : null}

      {surfaceMode === "notebook" && outlineItems.length > 0 ? (
        <nav
          className="scratch-outline"
          aria-label={t.scratchOutline as string}
        >
          {outlineItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`outline-item level-${item.level}`}
              onClick={() => handleOutlineNavigate(item)}
            >
              {item.title}
            </button>
          ))}
        </nav>
      ) : null}

      <div
        className="mode-tabs"
        role="tablist"
        aria-label={locale === "ar" ? "أنماط المفكرة" : "Scratchpad modes"}
        aria-orientation="horizontal"
      >
        {SCRATCHPAD_MODES.map((entry, index) => (
          <button
            type="button"
            role="tab"
            id={`scratch-tab-${entry}`}
            aria-controls="scratch-surface"
            aria-selected={surfaceMode === entry}
            tabIndex={surfaceMode === entry ? 0 : -1}
            key={entry}
            onClick={() => changeMode(entry)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            {modes[entry]}
          </button>
        ))}
      </div>

      <div className="scratch-toolbar">
        <button
          type="button"
          className="button button-sm"
          onClick={handleLocalSave}
        >
          {t.scratchSave as string}
        </button>
        <button
          type="button"
          className="button button-sm"
          onClick={handleClear}
        >
          {t.scratchClear as string}
        </button>
      </div>

      <div
        id="scratch-surface"
        role="tabpanel"
        aria-labelledby={`scratch-tab-${surfaceMode}`}
      >
        {renderSurface()}
      </div>

      <DeleteConfirmDialog
        locale={locale}
        open={Boolean(pendingTrash)}
        itemLabel={pendingTrash?.label}
        onCancel={() => setPendingTrash(null)}
        onConfirm={() => {
          if (pendingTrash) remove(pendingTrash.id);
          setPendingTrash(null);
        }}
      />
    </section>
  );
}

function ScratchpadTaskRow({
  task,
  locale,
  editing,
  editTitle,
  onStartEdit,
  onEditChange,
  onEditSave,
  onToggle,
  onDelete,
}: {
  task: Task;
  locale: Locale;
  editing: boolean;
  editTitle: string;
  onStartEdit: () => void;
  onEditChange: (v: string) => void;
  onEditSave: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const done = task.status === "done";
  return (
    <li className={`scratch-task-row ${done ? "is-done" : ""}`}>
      <button
        type="button"
        className="check-button"
        aria-pressed={done}
        onClick={onToggle}
      >
        {done ? "✓" : ""}
      </button>
      {editing ? (
        <input
          value={editTitle}
          onChange={(e) => onEditChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onEditSave();
            if (e.key === "Escape") onEditSave();
          }}
          onBlur={onEditSave}
        />
      ) : (
        <button
          type="button"
          className="scratch-task-title"
          onClick={onStartEdit}
        >
          {task.title}
        </button>
      )}
      <button
        type="button"
        className="icon-button danger"
        aria-label={locale === "ar" ? "حذف" : "Delete"}
        onClick={onDelete}
      >
        ×
      </button>
    </li>
  );
}
