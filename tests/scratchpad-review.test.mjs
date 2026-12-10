import assert from "node:assert/strict";
import test from "node:test";

function classifyLine(line) {
  const value = line.trim();
  if (/https?:\/\//i.test(value)) return "Link";
  if (/^(decide|decision|we will|agreed)\b/i.test(value)) return "Decision";
  if (/^(follow[- ]?up|check later|revisit)\b/i.test(value)) return "Follow-up";
  if (
    /^(task|implement|build|fix|deliver)\b/i.test(value) ||
    value.length > 80
  ) {
    return "Task";
  }
  if (/^(todo|call|email|send|buy|pay)\b/i.test(value) || value.length < 48) {
    return "Quick Todo";
  }
  return "Note";
}

function splitSelectionTitleAndBody(selected) {
  const trimmed = selected.replace(/\r\n/g, "\n").trim();
  if (!trimmed) return { title: "", description: "" };
  const lines = trimmed
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const first = lines[0] ?? trimmed;
  const title = first.slice(0, 80);
  const rest = trimmed.slice(first.length).replace(/^\n+/, "").trim();
  const description = rest || (first.length > 80 ? first.slice(80).trim() : "");
  return { title, description };
}

test("review classification labels links, decisions, and tasks", () => {
  assert.equal(classifyLine("https://example.com/spec"), "Link");
  assert.equal(classifyLine("Decision: ship the handoff"), "Decision");
  assert.equal(
    classifyLine("Implement release evidence pack for Nexora"),
    "Task",
  );
});

test("splitSelectionTitleAndBody uses the first line as title", () => {
  const split = splitSelectionTitleAndBody("Handoff note\nConfirm next step");
  assert.equal(split.title, "Handoff note");
  assert.equal(split.description, "Confirm next step");
});
