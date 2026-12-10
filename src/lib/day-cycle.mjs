/** @param {Date} [date] */
export function getLocalDayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** @param {Date} [date] */
export function getDayKey(date = new Date()) {
  return getLocalDayKey(date);
}

/** @param {Date} [date] */
export function getTomorrowDateKey(date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() + 1);
  return getLocalDayKey(d);
}

/**
 * @param {string} earlierKey
 * @param {string} laterKey
 */
export function daysBetweenLocalDayKeys(earlierKey, laterKey) {
  const earlier = parseLocalDayKey(earlierKey);
  const later = parseLocalDayKey(laterKey);
  if (!earlier || !later) return 0;
  const ms = later.getTime() - earlier.getTime();
  return Math.round(ms / 86_400_000);
}

/** @param {string} dayKey */
function parseLocalDayKey(dayKey) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}
