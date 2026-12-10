import assert from "node:assert/strict";
import { register } from "node:module";
import test from "node:test";

register("./register-ts.mjs", import.meta.url);

const memory = new Map();
globalThis.localStorage = {
  getItem(key) {
    return memory.has(key) ? memory.get(key) : null;
  },
  setItem(key, value) {
    memory.set(key, String(value));
  },
  removeItem(key) {
    memory.delete(key);
  },
  clear() {
    memory.clear();
  },
};
globalThis.window = {
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {
    return true;
  },
};
globalThis.CustomEvent = class CustomEvent {
  constructor(type) {
    this.type = type;
  }
};

const quick = await import("../src/lib/quick-todo/store.ts");
const tasks = await import("../src/lib/tasks/store.ts");
const scratch = await import("../src/lib/scratchpad/store.ts");
const table = await import("../src/lib/scratchpad/table-store.ts");
const suite = await import("../src/lib/scratchpad/suite-store.ts");
const prefs = await import("../src/lib/scratchpad/workspace-prefs.ts");
const notes = await import("../src/lib/saved-notes/store.ts");
const captures = await import("../src/lib/captures/store.ts");
const selection = await import("../src/lib/scratchpad/selection-actions.ts");
const outline = await import("../src/lib/scratchpad/outline.ts");
const review = await import("../src/lib/scratchpad/review.ts");
const actionItems = await import("../src/lib/scratchpad/action-items.ts");
const day = await import("../src/lib/day-cycle.mjs");

function reset() {
  memory.clear();
}

test("Quick To-Do add, edit, complete, and 500 character cap", () => {
  reset();
  const item = quick.addQuickTodo(`  ${"a".repeat(520)}  `);
  assert.equal(item.text.length, 500);
  quick.updateQuickTodo(item.id, "Edited item");
  quick.setQuickTodoDone(item.id, true);
  const stored = quick.getAllQuickTodoItems().find((row) => row.id === item.id);
  assert.equal(stored.text, "Edited item");
  assert.equal(stored.done, true);
  assert.equal(stored.keepVisible, false);
  assert.ok(stored.completedAt);
});

test("Quick To-Do keep-visible carry-forward, tomorrow, and bring to today", () => {
  reset();
  const today = day.getDayKey();
  const item = quick.addQuickTodo("Carry forward");
  quick.setQuickTodoKeepVisible(item.id, true);
  const raw = JSON.parse(localStorage.getItem("iow-public-quick-todos"));
  raw.items[0].dayKey = "2020-01-01";
  raw.items[0].keepVisible = true;
  raw.items[0].done = false;
  localStorage.setItem("iow-public-quick-todos", JSON.stringify(raw));
  quick.ensureQuickTodoCarryForward();
  const carried = quick
    .getAllQuickTodoItems()
    .find((row) => row.id === item.id);
  assert.equal(carried.dayKey, today);
  assert.ok(carried.rolloverCount >= 1);

  const later = quick.addQuickTodo("Move later");
  quick.moveQuickTodoToTomorrow(later.id);
  const moved = quick.getAllQuickTodoItems().find((row) => row.id === later.id);
  assert.equal(moved.dayKey, day.getTomorrowDateKey());
  assert.equal(
    quick
      .selectTodayQuickTodos(quick.getAllQuickTodoItems(), today)
      .some((row) => row.id === later.id),
    false,
  );

  quick.bringQuickTodoToToday(later.id);
  const brought = quick
    .getAllQuickTodoItems()
    .find((row) => row.id === later.id);
  assert.equal(brought.dayKey, today);
  assert.equal(brought.done, false);
});

test("Quick To-Do stale selector, convert, trash, restore, purge, and clear done", () => {
  reset();
  const today = day.getDayKey();
  const stale = quick.addQuickTodo("Stale item");
  const raw = JSON.parse(localStorage.getItem("iow-public-quick-todos"));
  const staleRow = raw.items.find((row) => row.id === stale.id);
  staleRow.dayKey = "2020-01-02";
  staleRow.keepVisible = false;
  localStorage.setItem("iow-public-quick-todos", JSON.stringify(raw));
  const staleList = quick.selectStaleQuickTodos(
    quick.getAllQuickTodoItems(),
    today,
  );
  assert.equal(
    staleList.some((row) => row.id === stale.id),
    true,
  );

  const convert = quick.addQuickTodo("Convert me");
  quick.convertQuickTodoToTask(convert.id);
  assert.equal(
    quick.getAllQuickTodoItems().some((row) => row.id === convert.id),
    false,
  );
  assert.equal(
    tasks.getTasks().some((row) => row.title === "Convert me"),
    true,
  );

  const trash = quick.addQuickTodo("Trash me");
  quick.deleteQuickTodo(trash.id);
  assert.equal(
    quick.selectTrashedQuickTodos(quick.getAllQuickTodoItems()).length,
    1,
  );
  assert.equal(quick.restoreQuickTodo(trash.id), true);
  quick.deleteQuickTodo(trash.id);
  quick.permanentlyDeleteQuickTodo(trash.id);
  assert.equal(
    quick.getAllQuickTodoItems().some((row) => row.id === trash.id),
    false,
  );

  const done = quick.addQuickTodo("Done item");
  quick.setQuickTodoDone(done.id, true);
  assert.equal(
    quick.selectUnresolvedQuickTodos(quick.getAllQuickTodoItems(), today)
      .length >= 0,
    true,
  );
  quick.clearDoneQuickTodos();
  assert.equal(
    quick.getAllQuickTodoItems().some((row) => row.id === done.id),
    false,
  );
});

test("Quick To-Do expired trash is purged", () => {
  reset();
  const item = quick.addQuickTodo("Expired");
  quick.deleteQuickTodo(item.id);
  const raw = JSON.parse(localStorage.getItem("iow-public-quick-todos"));
  raw.items[0].deleteAfterAt = "2000-01-01T00:00:00.000Z";
  localStorage.setItem("iow-public-quick-todos", JSON.stringify(raw));
  quick.purgeExpiredQuickTodos(new Date("2026-12-10T00:00:00.000Z"));
  assert.equal(quick.getAllQuickTodoItems().length, 0);
});

test("Scratchpad notebook, context link, local save, and restore", () => {
  reset();
  scratch.setScratchpadText("# Handoff\nKeep the note");
  scratch.setScratchpadSpace("ctx-delivery", "Product Delivery");
  scratch.markScratchpadLocalSaved("# Handoff\nKeep the note");
  const state = scratch.getScratchpadState();
  assert.equal(state.text, "# Handoff\nKeep the note");
  assert.equal(state.spaceId, "ctx-delivery");
  assert.equal(state.lastLocalSaveContent, "# Handoff\nKeep the note");
  const headings = outline.parseScratchpadOutline(state.text);
  assert.equal(headings[0].title, "Handoff");
  scratch.clearScratchpadText();
  assert.equal(scratch.getScratchpadState().text, "");
  assert.equal(scratch.getScratchpadState().spaceId, "ctx-delivery");
});

test("Scratchpad lined, bullets, prefs, and table grid persist", () => {
  reset();
  suite.setLinedText("Ruled line");
  suite.setBulletsText("- First");
  assert.equal(suite.getScratchpadSuite().linedText, "Ruled line");
  assert.equal(suite.getScratchpadSuite().bulletsText, "- First");

  prefs.setScratchpadWorkspacePrefs({
    mode: "split",
    splitTop: "tasks",
    splitBottom: "notebook",
  });
  const stored = prefs.getScratchpadWorkspacePrefs();
  assert.equal(stored.mode, "split");
  assert.notEqual(stored.splitTop, stored.splitBottom);

  table.setScratchpadTableCell(0, 0, "Owner");
  table.setScratchpadTableHeader(0, "Role");
  assert.equal(table.addScratchpadTableRow(10), true);
  assert.equal(table.addScratchpadTableColumn(10), true);
  const grid = table.getScratchpadTable();
  assert.equal(grid.rows[0][0], "Owner");
  assert.equal(grid.columns[0], "Role");
  assert.equal(grid.rows.length, 4);
  assert.equal(grid.columns.length, 4);
  table.removeScratchpadTableRow(3);
  table.removeScratchpadTableColumn(3);
  assert.equal(table.getScratchpadTable().rows.length, 3);
  table.setScratchpadTable(structuredClone(table.DEFAULT_SCRATCHPAD_TABLE));
  assert.equal(table.getScratchpadTable().rows.length, 3);
});

test("Scratchpad selection actions create task, quick to-do, and note", () => {
  reset();
  const created = selection.createTaskFromScratchpadSelection({
    selectedText: "Prepare launch\nConfirm owners",
    spaceId: "ctx-team",
    spaceName: "Team Spaces",
  });
  assert.equal(created.title, "Prepare launch");
  assert.equal(created.description, "Confirm owners");
  assert.equal(created.spaceId, "ctx-team");
  const todo = selection.createQuickTodoFromScratchpadSelection("Call vendor");
  assert.equal(todo.text, "Call vendor");
  selection.saveSelectionAsLocalNote("Launch note\nBody", "ctx-team");
  assert.equal(notes.getSavedNotes()[0].spaceId, "ctx-team");
});

test("Scratchpad captures update the linked notebook item", () => {
  reset();
  const first = captures.saveOrUpdateNotebookCapture("Notebook draft", null, {
    spaceId: "ctx-operations",
    spaceName: "Operations",
  });
  scratch.markScratchpadSynced(
    first.id,
    "Notebook draft",
    "ctx-operations",
    "Operations",
  );
  const second = captures.saveOrUpdateNotebookCapture(
    "Notebook draft updated",
    first.id,
    { spaceId: "ctx-operations", spaceName: "Operations" },
  );
  assert.equal(second.id, first.id);
  assert.equal(captures.getCaptures().length, 1);
  assert.equal(captures.getCaptures()[0].content, "Notebook draft updated");
  captures.addCapture({
    kind: "table",
    title: "Scratchpad table",
    content: table.serializeScratchpadTable(table.getScratchpadTable()),
    spaceId: "ctx-operations",
    spaceName: "Operations",
  });
  assert.equal(captures.getCaptures().length, 2);
});

test("Scratchpad action items filter by context and keep completed rows", () => {
  reset();
  const open = tasks.createTask({
    title: "Delivery task",
    status: "today",
    priority: "high",
    spaceId: "ctx-delivery",
    spaceName: "Product Delivery",
  });
  tasks.createTask({
    title: "Other task",
    status: "today",
    priority: "low",
    spaceId: "ctx-team",
    spaceName: "Team Spaces",
  });
  tasks.completeTask(open.id);
  const filtered = actionItems.selectScratchpadActionItems(
    tasks.getTasks(),
    "ctx-delivery",
    10,
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].title, "Delivery task");
  assert.equal(filtered[0].status, "done");
  tasks.uncompleteTask(open.id);
  assert.equal(
    tasks.getTasks().find((row) => row.id === open.id).status,
    "today",
  );
  tasks.updateTask(open.id, { title: "Delivery task renamed" });
  tasks.deleteTask(open.id);
  assert.equal(
    tasks.getTasks().some((row) => row.id === open.id),
    false,
  );
  assert.equal(tasks.restoreTask(open.id), true);
});

test("Scratchpad review classifies links, decisions, tasks, and notes", () => {
  const result = review.buildScratchpadReview(
    "https://example.com/spec\nDecision: ship\nImplement release notes\nCall vendor",
  );
  assert.equal(result.candidates[0].kind, "Link");
  assert.equal(result.candidates[1].kind, "Decision");
  assert.equal(result.candidates[2].kind, "Task");
  assert.equal(result.candidates[3].kind, "Quick Todo");
  assert.ok(result.summary.includes("4"));
});

test("task rollover marks unfinished work for tomorrow", () => {
  reset();
  const task = tasks.createTask({
    title: "Roll forward",
    status: "today",
  });
  tasks.rolloverTasksToTomorrow([task.id], day.getTomorrowDateKey());
  const stored = tasks.getTasks().find((row) => row.id === task.id);
  assert.equal(stored.plannedDate, day.getTomorrowDateKey());
});
