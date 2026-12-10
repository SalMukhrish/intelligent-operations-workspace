import type { SoftDeleteFields } from "../trash/types";

export type TaskStatus =
  | "inbox"
  | "today"
  | "next"
  | "waiting"
  | "blocked"
  | "done";

export type TaskPriority = "low" | "medium" | "high" | "critical";

export interface Task extends SoftDeleteFields {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  spaceId: string | null;
  spaceName: string | null;
  plannedDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  spaceId?: string | null;
  spaceName?: string | null;
  plannedDate?: string | null;
}

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};
