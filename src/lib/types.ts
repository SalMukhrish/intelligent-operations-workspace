export type Locale = "ar" | "en";
export type ScratchpadMode =
  | "notebook"
  | "lined"
  | "bullets"
  | "table"
  | "tasks"
  | "split";

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

export interface TodoStorage {
  load(): TodoItem[];
  save(items: TodoItem[]): void;
}

export interface ScratchpadStorage {
  load(): Record<ScratchpadMode, string>;
  save(notes: Record<ScratchpadMode, string>): void;
}

export const SCRATCHPAD_MODES: readonly ScratchpadMode[] = [
  "notebook",
  "lined",
  "bullets",
  "table",
  "tasks",
  "split",
];
