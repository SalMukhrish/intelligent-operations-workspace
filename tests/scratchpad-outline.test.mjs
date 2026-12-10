import assert from "node:assert/strict";
import test from "node:test";

// Mirrors src/lib/scratchpad/outline.ts for node:test (no TS loader).
function parseScratchpadOutline(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const items = [];
  let offset = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();
    const md = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (md) {
      const level = Math.min(md[1].length, 3);
      const title = md[2].trim();
      if (title) {
        items.push({ level, title, start: offset, lineIndex: i });
      }
    }
    offset += line.length + 1;
  }
  return items;
}

test("parseScratchpadOutline finds markdown headings", () => {
  const items = parseScratchpadOutline("# Intro\n## Section\nBody");
  assert.equal(items.length, 2);
  assert.equal(items[0].title, "Intro");
  assert.equal(items[1].level, 2);
});
