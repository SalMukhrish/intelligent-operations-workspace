import type { QuickTodoItem } from "./types";

export function normalizeQuickTodoItem(
  raw: Partial<QuickTodoItem> &
    Pick<QuickTodoItem, "id" | "text" | "done" | "dayKey" | "createdAt">,
): QuickTodoItem {
  return {
    id: raw.id,
    text: typeof raw.text === "string" ? raw.text : "",
    done: Boolean(raw.done),
    dayKey: typeof raw.dayKey === "string" ? raw.dayKey : "",
    createdAt:
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : new Date().toISOString(),
    keepVisible: Boolean(raw.keepVisible),
    completedAt:
      typeof raw.completedAt === "string" && raw.completedAt.length > 0
        ? raw.completedAt
        : null,
    rolloverCount:
      typeof raw.rolloverCount === "number" &&
      Number.isFinite(raw.rolloverCount) &&
      raw.rolloverCount > 0
        ? Math.floor(raw.rolloverCount)
        : 0,
    lastRolledDayKey:
      typeof raw.lastRolledDayKey === "string" &&
      raw.lastRolledDayKey.length > 0
        ? raw.lastRolledDayKey
        : null,
    deletedAt: raw.deletedAt ?? null,
    deleteAfterAt: raw.deleteAfterAt ?? null,
  };
}

export function normalizeQuickTodoItems(items: unknown): QuickTodoItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .filter(
      (
        item,
      ): item is Partial<QuickTodoItem> &
        Pick<
          QuickTodoItem,
          "id" | "text" | "done" | "dayKey" | "createdAt"
        > => {
        if (!item || typeof item !== "object") return false;
        const record = item as Record<string, unknown>;
        return (
          typeof record.id === "string" &&
          typeof record.text === "string" &&
          typeof record.dayKey === "string" &&
          typeof record.createdAt === "string"
        );
      },
    )
    .map((item) =>
      normalizeQuickTodoItem({
        ...item,
        done: Boolean(item.done),
      }),
    );
}
