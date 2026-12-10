import { TRASH_RETENTION_DAYS } from "./constants";
import type { SoftDeleteFields } from "./types";

export function computeTrashTimestamps(now = new Date()): {
  deletedAt: string;
  deleteAfterAt: string;
} {
  const deletedAt = now.toISOString();
  const deleteAfter = new Date(now);
  deleteAfter.setDate(deleteAfter.getDate() + TRASH_RETENTION_DAYS);
  return { deletedAt, deleteAfterAt: deleteAfter.toISOString() };
}

export function clearTrashFields(): Required<
  Pick<SoftDeleteFields, "deletedAt" | "deleteAfterAt">
> {
  return { deletedAt: null, deleteAfterAt: null };
}

export function isTrashed(item: SoftDeleteFields): boolean {
  return Boolean(item.deletedAt);
}

export function isActiveItem(item: SoftDeleteFields): boolean {
  return !item.deletedAt;
}

export function daysUntilPermanentDelete(
  deleteAfterAt: string,
  now = new Date(),
): number {
  const ms = new Date(deleteAfterAt).getTime() - now.getTime();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
}
