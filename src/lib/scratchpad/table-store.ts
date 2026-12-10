import {
  SCRATCHPAD_TABLE_STORAGE_KEY,
  SCRATCHPAD_TABLE_UPDATE_EVENT,
} from "./constants";

export const SCRATCHPAD_TABLE_NORMAL_MAX_ROWS = 10;
export const SCRATCHPAD_TABLE_NORMAL_MAX_COLS = 10;
export const SCRATCHPAD_TABLE_FOCUS_MAX_ROWS = 50;
export const SCRATCHPAD_TABLE_FOCUS_MAX_COLS = 50;

export type ScratchpadTableState = {
  columns: string[];
  rows: string[][];
};

export const DEFAULT_SCRATCHPAD_TABLE: ScratchpadTableState = {
  columns: ["A", "B", "C"],
  rows: [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ],
};

function defaultHeaderLabel(index: number): string {
  if (index < 26) return String.fromCharCode(65 + index);
  return `Col ${index + 1}`;
}

function normalizeTable(raw: unknown): ScratchpadTableState {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_SCRATCHPAD_TABLE);
  }
  const row = raw as Record<string, unknown>;
  const columns = Array.isArray(row.columns)
    ? row.columns
        .filter((c): c is string => typeof c === "string")
        .slice(0, SCRATCHPAD_TABLE_FOCUS_MAX_COLS)
    : [...DEFAULT_SCRATCHPAD_TABLE.columns];
  if (columns.length === 0) columns.push("A");

  const rowsRaw = Array.isArray(row.rows) ? row.rows : [];
  const rows: string[][] = rowsRaw
    .filter((r): r is unknown[] => Array.isArray(r))
    .slice(0, SCRATCHPAD_TABLE_FOCUS_MAX_ROWS)
    .map((r) => {
      const cells = r
        .map((c) => (typeof c === "string" ? c : ""))
        .slice(0, columns.length);
      while (cells.length < columns.length) cells.push("");
      return cells;
    });

  if (rows.length === 0) {
    rows.push(columns.map(() => ""));
  }

  return { columns, rows };
}

let snapshot: ScratchpadTableState = structuredClone(DEFAULT_SCRATCHPAD_TABLE);
let snapshotRaw: string | null | undefined;

export const SERVER_SCRATCHPAD_TABLE: ScratchpadTableState = structuredClone(
  DEFAULT_SCRATCHPAD_TABLE,
);

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SCRATCHPAD_TABLE_UPDATE_EVENT));
}

export function getScratchpadTable(): ScratchpadTableState {
  if (typeof window === "undefined") return SERVER_SCRATCHPAD_TABLE;
  try {
    const raw = localStorage.getItem(SCRATCHPAD_TABLE_STORAGE_KEY);
    if (raw === snapshotRaw) return snapshot;
    snapshotRaw = raw;
    snapshot = raw
      ? normalizeTable(JSON.parse(raw))
      : structuredClone(DEFAULT_SCRATCHPAD_TABLE);
    return snapshot;
  } catch {
    snapshot = structuredClone(DEFAULT_SCRATCHPAD_TABLE);
    return snapshot;
  }
}

function write(next: ScratchpadTableState) {
  if (typeof window === "undefined") return;
  const normalized = normalizeTable(next);
  const serialized = JSON.stringify(normalized);
  localStorage.setItem(SCRATCHPAD_TABLE_STORAGE_KEY, serialized);
  snapshot = normalized;
  snapshotRaw = serialized;
  emit();
}

export function setScratchpadTable(next: ScratchpadTableState) {
  write(next);
}

export function setScratchpadTableCell(
  rowIndex: number,
  colIndex: number,
  value: string,
) {
  const current = getScratchpadTable();
  const rows = current.rows.map((r) => [...r]);
  if (!rows[rowIndex] || colIndex < 0 || colIndex >= current.columns.length) {
    return;
  }
  const row = rows[rowIndex];
  if (!row) return;
  row[colIndex] = value;
  write({ ...current, rows });
}

export function setScratchpadTableHeader(colIndex: number, value: string) {
  const current = getScratchpadTable();
  if (colIndex < 0 || colIndex >= current.columns.length) return;
  const columns = [...current.columns];
  const fallback = columns[colIndex] ?? "";
  columns[colIndex] = value.trim() || fallback;
  write({ ...current, columns });
}

export function addScratchpadTableRow(maxRows: number) {
  const current = getScratchpadTable();
  if (current.rows.length >= maxRows) return false;
  write({
    ...current,
    rows: [...current.rows, current.columns.map(() => "")],
  });
  return true;
}

export function removeScratchpadTableRow(rowIndex: number) {
  const current = getScratchpadTable();
  if (current.rows.length <= 1) return;
  write({
    ...current,
    rows: current.rows.filter((_, i) => i !== rowIndex),
  });
}

export function addScratchpadTableColumn(maxCols: number) {
  const current = getScratchpadTable();
  if (current.columns.length >= maxCols) return false;
  const label = defaultHeaderLabel(current.columns.length);
  write({
    columns: [...current.columns, label],
    rows: current.rows.map((r) => [...r, ""]),
  });
  return true;
}

export function removeScratchpadTableColumn(colIndex: number) {
  const current = getScratchpadTable();
  if (current.columns.length <= 1) return;
  write({
    columns: current.columns.filter((_, i) => i !== colIndex),
    rows: current.rows.map((r) => r.filter((_, i) => i !== colIndex)),
  });
}

export function serializeScratchpadTable(table: ScratchpadTableState): string {
  return JSON.stringify(table);
}

export function tableExceedsNormalViewport(
  table: ScratchpadTableState,
): boolean {
  return (
    table.rows.length > SCRATCHPAD_TABLE_NORMAL_MAX_ROWS ||
    table.columns.length > SCRATCHPAD_TABLE_NORMAL_MAX_COLS
  );
}
