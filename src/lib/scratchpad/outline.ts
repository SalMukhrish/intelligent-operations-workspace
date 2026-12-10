export type ScratchpadOutlineItem = {
  id: string;
  level: 1 | 2 | 3;
  title: string;
  start: number;
  lineIndex: number;
};

export function parseScratchpadOutline(text: string): ScratchpadOutlineItem[] {
  const normalized = text.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const items: ScratchpadOutlineItem[] = [];
  let offset = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();
    const md = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (md) {
      const level = Math.min(md[1].length, 3) as 1 | 2 | 3;
      const title = md[2].trim();
      if (title) {
        items.push({
          id: `md-${i}-${offset}`,
          level,
          title,
          start: offset,
          lineIndex: i,
        });
      }
    } else {
      const next = (lines[i + 1] ?? "").trim();
      const isSeparator =
        /^-{3,}$/.test(next) ||
        /^={3,}$/.test(next) ||
        /^_{3,}$/.test(next) ||
        /^─{3,}$/.test(next);
      const looksLikeLabel =
        trimmed.length > 0 &&
        trimmed.length <= 64 &&
        !trimmed.includes("://") &&
        !/^[•\-*]\s/.test(trimmed) &&
        /[A-Za-z\u0600-\u06FF]/.test(trimmed);
      if (isSeparator && looksLikeLabel) {
        items.push({
          id: `sep-${i}-${offset}`,
          level: 2,
          title: trimmed.replace(/[:：]\s*$/, ""),
          start: offset,
          lineIndex: i,
        });
      }
    }
    offset += line.length + 1;
  }

  return items;
}

export function focusScratchpadOutlineTarget(
  el: HTMLTextAreaElement,
  item: ScratchpadOutlineItem,
): void {
  const start = Math.max(0, Math.min(item.start, el.value.length));
  el.focus();
  el.setSelectionRange(start, start);
  const ratio = el.value.length > 0 ? start / el.value.length : 0;
  el.scrollTop = Math.max(0, el.scrollHeight * ratio - el.clientHeight * 0.25);
}
