import type { Task } from "../tasks/types";
import { PRIORITY_ORDER } from "../tasks/types";

const ACTION_ITEM_STATUSES = new Set([
  "today",
  "inbox",
  "next",
  "waiting",
  "done",
]);

function statusRank(status: Task["status"]): number {
  switch (status) {
    case "today":
      return 0;
    case "inbox":
      return 1;
    case "next":
      return 2;
    case "waiting":
      return 3;
    case "done":
      return 8;
    default:
      return 9;
  }
}

export function selectScratchpadActionItems(
  tasks: Task[],
  spaceId: string | null,
  limit = 10,
): Task[] {
  const eligible = tasks.filter((task) =>
    ACTION_ITEM_STATUSES.has(task.status),
  );

  let pool = eligible;
  if (spaceId) {
    const forSpace = eligible.filter((task) => task.spaceId === spaceId);
    if (forSpace.length > 0) {
      pool = forSpace;
    } else {
      pool = eligible.filter(
        (task) =>
          task.status === "today" ||
          task.status === "inbox" ||
          task.status === "done",
      );
    }
  } else {
    pool = eligible.filter(
      (task) =>
        task.status === "today" ||
        task.status === "inbox" ||
        task.status === "done",
    );
  }

  return [...pool]
    .sort((a, b) => {
      const openA = a.status === "done" ? 1 : 0;
      const openB = b.status === "done" ? 1 : 0;
      if (openA !== openB) return openA - openB;
      const byStatus = statusRank(a.status) - statusRank(b.status);
      if (byStatus !== 0) return byStatus;
      const byPriority =
        PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      if (byPriority !== 0) return byPriority;
      return a.id.localeCompare(b.id);
    })
    .slice(0, limit);
}
