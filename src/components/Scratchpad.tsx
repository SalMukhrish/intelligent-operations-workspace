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
import {
  addCapture,
  getCaptures,
  saveOrUpdateNotebookCapture,
} from "../lib/captures/store";
import { copy } from "../lib/copy";
import { addQuickTodo } from "../lib/quick-todo/store";
import { createSavedNote, getSavedNotes } from "../lib/saved-notes/store";
import { selectScratchpadActionItems } from "../lib/scratchpad/action-items";
import {
  getScratchpadContext,
  SCRATCHPAD_CONTEXTS,
  scratchpadContextLabel,
} from "../lib/scratchpad/contexts";
import {
  focusScratchpadOutlineTarget,
  parseScratchpadOutline,
  type ScratchpadOutlineItem,
} from "../lib/scratchpad/outline";
import {
  buildScratchpadReview,
  type ScratchpadReview,
} from "../lib/scratchpad/review";
import {
  createQuickTodoFromScratchpadSelection,
  createTaskFromScratchpadSelection,
  saveSelectionAsLocalNote,
} from "../lib/scratchpad/selection-actions";
import {
  DEFAULT_SCRATCHPAD_TABLE,
  serializeScratchpadTable,
  setScratchpadTable,
} from "../lib/scratchpad/table-store";
import type {
  ScratchpadSplitPane,
  ScratchpadSurfaceMode,
} from "../lib/scratchpad/workspace-prefs";
import { createTask } from "../lib/tasks/store";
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

function ensureBulletPrefix(line: string): string {
  const trimmed = line.trimStart();
  if (!trimmed) return "- ";
  if (/^[-*•]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) return line;
  return `- ${trimmed}`;
}

export function Scratchpad({ locale, onTypingChange }: ScratchpadProps) {
  const t = copy[locale];
  const modes = t.modes as Record<ScratchpadMode, string>;
  const [focusOpen, setFocusOpen] = useState(false);
  const {
    text,
    lastLocalSaveContent,
    lastSavedContent,
    linkedInboxId,
    spaceId,
    spaceName,
    setText,
    setSpace,
    markLocalSaved,
    markSynced,
    clear,
  } = useScratchpad();
  const { allTasks, create, complete, uncomplete, update, remove } = useTasks();
  const { linedText, bulletsText, setLinedText, setBulletsText } =
    useScratchpadSuite();
  const { prefs, setPrefs } = useScratchpadWorkspacePrefs();
  const tableApi = useScratchpadTable({ focus: focusOpen });
  const [review, setReview] = useState<ScratchpadReview | null>(null);
  const [notesTick, setNotesTick] = useState(0);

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
    () => selectScratchpadActionItems(allTasks, spaceId, 10),
    [allTasks, spaceId],
  );
  const contextLabel =
    scratchpadContextLabel(spaceId, locale) ??
    (spaceId ? spaceName : (t.scratchContextBadge as string));
  const syncedTrimmed = (lastSavedContent ?? "").trim();
  const isInboxDirty = trimmed.length > 0 && trimmed !== syncedTrimmed;
  const hasActiveCaptureLink = Boolean(
    linkedInboxId && syncedTrimmed.length > 0,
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

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setSelection(null);
        if (focusOpen) setFocusOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusOpen]);

  function refreshLocalLists() {
    setNotesTick((value) => value + 1);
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

  function resolveRoutingMode() {
    if (surfaceMode === "split") return prefs.splitTop;
    return surfaceMode;
  }

  function textForMode(mode: string) {
    if (mode === "lined") return linedText.trim();
    if (mode === "bullets") return bulletsText.trim();
    if (mode === "notebook") return trimmed;
    return "";
  }

  function tableReviewText() {
    const table = tableApi.table;
    return [
      "Scratchpad table review",
      `Size: ${table.rows.length}×${table.columns.length}`,
      `Headers: ${table.columns.join(" | ")}`,
      ...table.rows
        .slice(0, 20)
        .map((row, i) => `${i + 1}. ${row.join(" | ")}`),
    ].join("\n");
  }

  function handleSendToCaptures(selectionText?: string) {
    const mode = resolveRoutingMode();
    if (selectionText?.trim()) {
      addCapture({
        kind: "text-note",
        title: selectionText.trim().slice(0, 80),
        content: selectionText.trim(),
        spaceId,
        spaceName,
      });
      refreshLocalLists();
      showToast(t.scratchSentInbox as string);
      return;
    }
    if (mode === "table") {
      addCapture({
        kind: "table",
        title: locale === "ar" ? "جدول من المفكرة" : "Scratchpad table",
        content: serializeScratchpadTable(tableApi.table),
        spaceId,
        spaceName,
      });
      refreshLocalLists();
      showToast(t.scratchSentInbox as string);
      return;
    }
    const content = textForMode(mode);
    if (!content) return;
    if (mode === "notebook") {
      if (!isInboxDirty) return;
      const item = saveOrUpdateNotebookCapture(
        content,
        hasActiveCaptureLink ? linkedInboxId : null,
        { spaceId, spaceName },
      );
      markSynced(item.id, content, spaceId, spaceName);
    } else {
      addCapture({
        kind: "text-note",
        title: content.split("\n")[0]?.slice(0, 80) || "Scratchpad capture",
        content,
        spaceId,
        spaceName,
      });
    }
    refreshLocalLists();
    showToast(t.scratchSentInbox as string);
  }

  function handleSaveContentNote() {
    const mode = resolveRoutingMode();
    if (mode === "table") {
      createSavedNote({
        title: locale === "ar" ? "جدول من المفكرة" : "Scratchpad table",
        body: serializeScratchpadTable(tableApi.table),
        spaceId,
      });
    } else {
      const content = textForMode(mode);
      if (!content) return;
      createSavedNote({
        title: content.split("\n")[0]?.slice(0, 80) || "Scratchpad note",
        body: content,
        spaceId,
      });
    }
    refreshLocalLists();
    showToast(t.scratchContentNoteSaved as string);
  }

  function handleReview() {
    const mode = resolveRoutingMode();
    const content = mode === "table" ? tableReviewText() : textForMode(mode);
    if (!content) return;
    setReview(buildScratchpadReview(content));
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
        onChange={(event) => {
          const next = event.target.value;
          if (
            mode === "bullets" &&
            !bulletsText &&
            next &&
            !/^[-*•]/.test(next.trimStart())
          ) {
            setValue(ensureBulletPrefix(next));
            return;
          }
          setValue(next);
        }}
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
      exceedsNormal,
      canAddRow,
      canAddColumn,
    } = tableApi;
    const truncated = !focusOpen && exceedsNormal;
    const displayRows = truncated ? table.rows.slice(0, 10) : table.rows;
    const displayCols = truncated ? table.columns.slice(0, 10) : table.columns;

    return (
      <div className={`scratch-table-wrap ${compact ? "compact" : ""}`}>
        <div className="scratch-table-toolbar">
          <button
            type="button"
            className="button button-sm"
            onClick={() => addRow()}
            disabled={!canAddRow}
          >
            {t.scratchTableAddRow as string}
          </button>
          <button
            type="button"
            className="button button-sm"
            onClick={() => addColumn()}
            disabled={!canAddColumn}
          >
            {t.scratchTableAddCol as string}
          </button>
          <span className="table-dim">
            {table.rows.length}×{table.columns.length}
          </span>
          {truncated ? (
            <span className="table-hint">
              {t.scratchTableFocusHint as string}
            </span>
          ) : null}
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
                      disabled={table.columns.length <= 1}
                      hidden={table.columns.length <= 1}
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
                      disabled={table.rows.length <= 1}
                      hidden={table.rows.length <= 1}
                    >
                      −
                    </button>
                  </th>
                  {(truncated ? row.slice(0, 10) : row).map(
                    (cell, colIndex) => (
                      <td key={`c-${rowIndex}-${colIndex}`}>
                        <input
                          value={cell}
                          onChange={(e) =>
                            setCell(rowIndex, colIndex, e.target.value)
                          }
                        />
                      </td>
                    ),
                  )}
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
            create(title, { spaceId, spaceName });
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
                {SPLIT_PANES.filter((pane) => pane !== prefs.splitBottom).map(
                  (pane) => (
                    <option key={pane} value={pane}>
                      {modes[pane as ScratchpadMode]}
                    </option>
                  ),
                )}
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
                {SPLIT_PANES.filter((pane) => pane !== prefs.splitTop).map(
                  (pane) => (
                    <option key={pane} value={pane}>
                      {modes[pane as ScratchpadMode]}
                    </option>
                  ),
                )}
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
        <div className="scratch-context">
          <label>
            <span className="sr-only">{t.scratchContext as string}</span>
            <select
              aria-label={t.scratchContext as string}
              value={spaceId ?? "none"}
              onChange={(event) => {
                const value = event.target.value;
                if (!value || value === "none") {
                  setSpace(null, null);
                  return;
                }
                const context = getScratchpadContext(value);
                setSpace(context?.id ?? null, context?.name ?? null);
              }}
            >
              <option value="none">{t.scratchContextGlobal as string}</option>
              {SCRATCHPAD_CONTEXTS.map((context) => (
                <option key={context.id} value={context.id}>
                  {locale === "ar" ? context.nameAr : context.name}
                </option>
              ))}
            </select>
          </label>
          <span className="local-pill">{contextLabel}</span>
          <span className={`saved-label ${isLocallyDirty ? "is-dirty" : ""}`}>
            <i aria-hidden="true" />
            {statusLabel}
          </span>
        </div>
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
                  spaceId,
                  spaceName,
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
                saveSelectionAsLocalNote(selection.text, spaceId);
                refreshLocalLists();
                showToast(t.scratchNoteSaved as string);
              }}
            >
              {t.scratchSaveNote as string}
            </button>
            <button
              type="button"
              className="button button-sm"
              onClick={() => handleSendToCaptures(selection.text)}
            >
              {t.scratchSendSelectionInbox as string}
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
          onClick={() => handleSendToCaptures()}
        >
          {t.scratchSendInbox as string}
        </button>
        <button
          type="button"
          className="button button-sm"
          onClick={handleSaveContentNote}
        >
          {t.scratchSaveContentNote as string}
        </button>
        <button
          type="button"
          className="button button-sm"
          onClick={handleReview}
        >
          {t.scratchReview as string}
        </button>
        <button
          type="button"
          className="button button-sm"
          onClick={() => setFocusOpen((open) => !open)}
        >
          {focusOpen
            ? (t.scratchCloseFocus as string)
            : (t.scratchOpenFocus as string)}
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

      {focusOpen ? (
        <div className="dialog-backdrop" role="presentation">
          <div
            className="scratch-focus-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t.scratchFocusTitle as string}
          >
            <div className="scratch-focus-head">
              <p className="scratch-focus-label">
                {t.scratchFocusTitle as string}
              </p>
              <button
                type="button"
                className="button button-sm"
                onClick={() => setFocusOpen(false)}
              >
                {t.scratchCloseFocus as string}
              </button>
            </div>
            <div className="scratch-focus-panel">{renderSurface()}</div>
          </div>
        </div>
      ) : null}

      {review ? (
        <section
          className="scratch-review"
          aria-labelledby="scratch-review-heading"
        >
          <h3 id="scratch-review-heading">{t.scratchReviewTitle as string}</h3>
          <p>{review.summary}</p>
          <ul>
            {review.candidates.map((row) => (
              <li key={`${row.kind}-${row.text}`}>
                <strong>{row.kind}</strong> — {row.text}
                <div className="selection-actions">
                  <button
                    type="button"
                    className="button button-sm"
                    onClick={() => {
                      createTask({
                        title: row.text.slice(0, 80),
                        status: "today",
                        spaceId,
                        spaceName,
                      });
                      showToast(t.scratchTaskCreated as string);
                    }}
                  >
                    {t.scratchReviewApproveTask as string}
                  </button>
                  <button
                    type="button"
                    className="button button-sm"
                    onClick={() => {
                      addQuickTodo(row.text);
                      showToast(t.scratchQuickTodoCreated as string);
                    }}
                  >
                    {t.scratchReviewApproveTodo as string}
                  </button>
                  <button
                    type="button"
                    className="button button-sm"
                    onClick={() => {
                      createSavedNote({
                        title: row.text.slice(0, 80),
                        body: row.text,
                        spaceId,
                      });
                      refreshLocalLists();
                      showToast(t.scratchNoteSaved as string);
                    }}
                  >
                    {t.scratchReviewApproveNote as string}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {review.risks.length > 0 ? (
            <ul>
              {review.risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
          ) : null}
          {review.nextSteps.length > 0 ? (
            <ul>
              {review.nextSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <div className="scratch-local-lists" data-tick={notesTick}>
        {getSavedNotes().length > 0 ? (
          <div>
            <h3>{t.scratchSavedNotes as string}</h3>
            <ul>
              {getSavedNotes()
                .slice(0, 8)
                .map((note) => (
                  <li key={note.id}>
                    <strong>{note.title}</strong>
                    <p>{note.body.slice(0, 180)}</p>
                  </li>
                ))}
            </ul>
          </div>
        ) : null}
        {getCaptures().length > 0 ? (
          <div>
            <h3>{t.scratchCaptures as string}</h3>
            <ul>
              {getCaptures()
                .slice(0, 8)
                .map((item) => (
                  <li key={item.id}>
                    <strong>{item.title}</strong>
                    <p>{item.content.slice(0, 180)}</p>
                  </li>
                ))}
            </ul>
          </div>
        ) : null}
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
