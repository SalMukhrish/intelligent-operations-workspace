import assert from "node:assert/strict";
import test from "node:test";
import {
  createTodo,
  isTodoItem,
  removeTodo,
  toggleTodo,
  updateTodo,
} from "../src/lib/todo-state.mjs";

test("createTodo trims text, sets a stable shape and rejects empty content", () => {
  assert.deepEqual(
    createTodo("  Review evidence  ", "task-1", "2026-12-09T00:00:00Z"),
    {
      id: "task-1",
      text: "Review evidence",
      done: false,
      createdAt: "2026-12-09T00:00:00Z",
    },
  );
  assert.equal(createTodo("  ", "task-2"), null);
});

test("createTodo caps input at 500 characters", () => {
  assert.equal(createTodo("x".repeat(600), "task-1").text.length, 500);
});

test("task transitions are immutable and preserve unrelated rows", () => {
  const rows = [
    { id: "a", text: "First", done: false, createdAt: "2026-12-09" },
    { id: "b", text: "Second", done: false, createdAt: "2026-12-09" },
  ];
  const toggled = toggleTodo(rows, "a");
  assert.equal(toggled[0].done, true);
  assert.equal(rows[0].done, false);
  assert.equal(updateTodo(toggled, "a", " Updated ")[0].text, "Updated");
  assert.equal(removeTodo(toggled, "a").length, 1);
});

test("isTodoItem rejects malformed persisted records", () => {
  assert.equal(
    isTodoItem({ id: "a", text: "Task", done: false, createdAt: "now" }),
    true,
  );
  assert.equal(isTodoItem({ id: "a", text: "Task", done: "no" }), false);
});
