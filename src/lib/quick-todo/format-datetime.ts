import { getLocalDayKey } from "../day-cycle.mjs";
import type { Locale } from "../types";

export function formatQuickTodoDateTime(
  iso: string,
  locale: Locale,
  now = new Date(),
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const isAr = locale === "ar";
  const localeTag = isAr ? "ar-SA" : "en-US";
  const time = new Intl.DateTimeFormat(localeTag, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  const dayKey = getLocalDayKey(date);
  const todayKey = getLocalDayKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getLocalDayKey(yesterday);

  if (dayKey === todayKey) {
    return isAr ? `اليوم الساعة ${time}` : `today at ${time}`;
  }
  if (dayKey === yesterdayKey) {
    return isAr ? `أمس الساعة ${time}` : `yesterday at ${time}`;
  }

  const datePart = new Intl.DateTimeFormat(localeTag, {
    month: "short",
    day: "numeric",
  }).format(date);

  return isAr ? `${datePart} الساعة ${time}` : `${datePart} at ${time}`;
}
