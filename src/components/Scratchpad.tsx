import { useEffect, useState } from "react";
import { copy } from "../lib/copy";
import { browserScratchpadStorage } from "../lib/storage";
import type { Locale, ScratchpadMode, ScratchpadStorage } from "../lib/types";
import { SCRATCHPAD_MODES } from "../lib/types";

export interface ScratchpadProps {
  locale: Locale;
  storage?: ScratchpadStorage;
  onTypingChange?: (typing: boolean) => void;
}

export function Scratchpad({
  locale,
  storage = browserScratchpadStorage,
  onTypingChange,
}: ScratchpadProps) {
  const t = copy[locale];
  const [notes, setNotes] = useState(() => storage.load());
  const [mode, setMode] = useState<ScratchpadMode>("notebook");

  useEffect(() => storage.save(notes), [notes, storage]);

  function update(value: string) {
    setNotes((current) => ({ ...current, [mode]: value }));
  }

  function changeMode(next: ScratchpadMode) {
    setMode(next);
    requestAnimationFrame(() =>
      document.getElementById(`scratch-tab-${next}`)?.focus(),
    );
  }

  function moveTab(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next = index;
    const direction = locale === "ar" ? -1 : 1;
    if (event.key === "ArrowRight") next += direction;
    else if (event.key === "ArrowLeft") next -= direction;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = SCRATCHPAD_MODES.length - 1;
    else return;
    event.preventDefault();
    changeMode(
      SCRATCHPAD_MODES[
        (next + SCRATCHPAD_MODES.length) % SCRATCHPAD_MODES.length
      ],
    );
  }

  const modes = t.modes as Record<ScratchpadMode, string>;
  return (
    <section className="panel scratch-panel" aria-labelledby="scratch-heading">
      <header className="panel-heading">
        <div>
          <p className="eyebrow">02 / CAPTURE</p>
          <h2 id="scratch-heading">{t.scratchpad as string}</h2>
          <p>{t.scratchHint as string}</p>
        </div>
        <span className="saved-label">
          <i aria-hidden="true" />
          {t.saved as string}
        </span>
      </header>
      <div
        className="mode-tabs"
        role="tablist"
        aria-label={locale === "ar" ? "أنماط المفكرة" : "Scratchpad modes"}
        aria-orientation="horizontal"
      >
        {SCRATCHPAD_MODES.map((entry, index) => (
          <button
            type="button"
            role="tab"
            id={`scratch-tab-${entry}`}
            aria-controls="scratch-surface"
            aria-selected={mode === entry}
            tabIndex={mode === entry ? 0 : -1}
            key={entry}
            onClick={() => setMode(entry)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            {modes[entry]}
          </button>
        ))}
      </div>
      <div
        id="scratch-surface"
        role="tabpanel"
        aria-labelledby={`scratch-tab-${mode}`}
      >
        <label className="sr-only" htmlFor="scratch-note">
          {t.noteLabel as string}
        </label>
        <textarea
          id="scratch-note"
          name="scratchpad"
          value={notes[mode]}
          onChange={(event) => update(event.target.value)}
          onFocus={() => onTypingChange?.(true)}
          onBlur={() => onTypingChange?.(false)}
          dir="auto"
          spellCheck={mode !== "table"}
          className={`scratch-editor mode-${mode}`}
          rows={mode === "split" ? 7 : 10}
          placeholder={
            locale === "ar"
              ? "دوّن فكرة أو خطوة تالية…"
              : "Capture an idea or next step…"
          }
        />
        <p className="editor-footnote">
          {mode === "table"
            ? locale === "ar"
              ? "نص منسق بفواصل |"
              : "Plain text rows separated with |"
            : modes[mode]}
        </p>
      </div>
    </section>
  );
}
