import { useCallback, useSyncExternalStore } from "react";
import { SCRATCHPAD_TABLE_UPDATE_EVENT } from "../lib/scratchpad/constants";
import {
  addScratchpadTableColumn,
  addScratchpadTableRow,
  getScratchpadTable,
  removeScratchpadTableColumn,
  removeScratchpadTableRow,
  SCRATCHPAD_TABLE_FOCUS_MAX_COLS,
  SCRATCHPAD_TABLE_FOCUS_MAX_ROWS,
  SCRATCHPAD_TABLE_NORMAL_MAX_COLS,
  SCRATCHPAD_TABLE_NORMAL_MAX_ROWS,
  SERVER_SCRATCHPAD_TABLE,
  setScratchpadTableCell,
  setScratchpadTableHeader,
  tableExceedsNormalViewport,
} from "../lib/scratchpad/table-store";

function subscribe(cb: () => void) {
  window.addEventListener(SCRATCHPAD_TABLE_UPDATE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(SCRATCHPAD_TABLE_UPDATE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useScratchpadTable(options?: { focus?: boolean }) {
  const focus = Boolean(options?.focus);
  const maxRows = focus
    ? SCRATCHPAD_TABLE_FOCUS_MAX_ROWS
    : SCRATCHPAD_TABLE_NORMAL_MAX_ROWS;
  const maxCols = focus
    ? SCRATCHPAD_TABLE_FOCUS_MAX_COLS
    : SCRATCHPAD_TABLE_NORMAL_MAX_COLS;

  const table = useSyncExternalStore(
    subscribe,
    getScratchpadTable,
    () => SERVER_SCRATCHPAD_TABLE,
  );

  const exceedsNormal = tableExceedsNormalViewport(table);

  return {
    table,
    maxRows,
    maxCols,
    canAddRow: table.rows.length < maxRows,
    canAddColumn: table.columns.length < maxCols,
    exceedsNormal,
    setCell: useCallback(
      (row: number, col: number, value: string) =>
        setScratchpadTableCell(row, col, value),
      [],
    ),
    setHeader: useCallback(
      (col: number, value: string) => setScratchpadTableHeader(col, value),
      [],
    ),
    addRow: useCallback(() => addScratchpadTableRow(maxRows), [maxRows]),
    removeRow: useCallback((i: number) => removeScratchpadTableRow(i), []),
    addColumn: useCallback(() => addScratchpadTableColumn(maxCols), [maxCols]),
    removeColumn: useCallback(
      (i: number) => removeScratchpadTableColumn(i),
      [],
    ),
  };
}
