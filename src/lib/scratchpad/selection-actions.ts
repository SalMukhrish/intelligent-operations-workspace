import { addQuickTodo } from "../quick-todo/store";
import type { QuickTodoItem } from "../quick-todo/types";
import { createSavedNote } from "../saved-notes/store";
import { createTask } from "../tasks/store";
import type { Task } from "../tasks/types";

const TITLE_MAX = 80;

export function splitSelectionTitleAndBody(selected: string): {
  title: string;
  description: string;
} {
  const trimmed = selected.replace(/\r\n/g, "\n").trim();
  if (!trimmed) return { title: "", description: "" };
  const lines = trimmed
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const first = lines[0] ?? trimmed;
  const title = first.slice(0, TITLE_MAX);
  const rest = trimmed.slice(first.length).replace(/^\n+/, "").trim();
  const description =
    rest || (first.length > TITLE_MAX ? first.slice(TITLE_MAX).trim() : "");
  return { title, description };
}

export function createTaskFromScratchpadSelection(input: {
  selectedText: string;
  title?: string;
  spaceId?: string | null;
  spaceName?: string | null;
}): Task {
  const { title: derived, description } = splitSelectionTitleAndBody(
    input.selectedText,
  );
  const title = (input.title?.trim() || derived).slice(0, TITLE_MAX);
  return createTask({
    title,
    description: description || undefined,
    status: "today",
    priority: "medium",
    spaceId: input.spaceId ?? null,
    spaceName: input.spaceName ?? null,
  });
}

export function createQuickTodoFromScratchpadSelection(
  selectedText: string,
): QuickTodoItem {
  return addQuickTodo(selectedText.trim());
}

export function saveSelectionAsLocalNote(
  selectedText: string,
  spaceId?: string | null,
): void {
  const body = selectedText.trim();
  const { title } = splitSelectionTitleAndBody(body);
  createSavedNote({
    title: title || "Scratchpad selection",
    body,
    spaceId: spaceId ?? null,
  });
}
