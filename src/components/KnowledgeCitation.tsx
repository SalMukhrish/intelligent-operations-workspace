import { useMemo, useState } from "react";
import { copy } from "../lib/copy";
import type { Locale } from "../lib/types";

export interface KnowledgeSource {
  id: string;
  title: string;
  excerpt: string;
  status: "current" | "superseded" | "synthetic";
}

export interface KnowledgeCitationProps {
  locale: Locale;
  sources?: KnowledgeSource[];
}

const DEFAULT_SOURCES: KnowledgeSource[] = [
  {
    id: "DOC-01",
    title: "Product overview",
    excerpt:
      "Intelligent Operations Workspace connects projects, tasks, decisions, and governed agent assistance.",
    status: "current",
  },
  {
    id: "DOC-02",
    title: "Agent governance",
    excerpt:
      "Model proposals require server validation and one-time human authorization before write actions.",
    status: "current",
  },
  {
    id: "DOC-04",
    title: "BI limitations note",
    excerpt:
      "Demo indicators are calculated from synthetic project records and remain labeled as demonstration data.",
    status: "synthetic",
  },
];

export function KnowledgeCitation({
  locale,
  sources = DEFAULT_SOURCES,
}: KnowledgeCitationProps) {
  const t = copy[locale];
  const [activeId, setActiveId] = useState(sources[0]?.id ?? "");
  const active = useMemo(
    () => sources.find((source) => source.id === activeId) ?? sources[0],
    [activeId, sources],
  );

  if (!active) return null;

  return (
    <section
      className="panel citation-panel"
      aria-labelledby="citation-heading"
    >
      <header className="panel-heading">
        <div>
          <p className="eyebrow">03 / KNOWLEDGE</p>
          <h2 id="citation-heading">{t.citation as string}</h2>
          <p>{t.citationHint as string}</p>
        </div>
      </header>
      <div className="citation-layout">
        <div
          className="citation-list"
          role="listbox"
          aria-label={t.citation as string}
        >
          {sources.map((source) => (
            <button
              key={source.id}
              type="button"
              role="option"
              aria-selected={source.id === active.id}
              className={source.id === active.id ? "is-active" : undefined}
              onClick={() => setActiveId(source.id)}
            >
              <strong dir="ltr">{source.id}</strong>
              <span>{source.title}</span>
            </button>
          ))}
        </div>
        <article className="citation-card" aria-live="polite">
          <header>
            <h3>{active.title}</h3>
            <span className={`status-chip status-${active.status}`} dir="ltr">
              {active.status === "current"
                ? (t.citationCurrent as string)
                : active.status === "superseded"
                  ? (t.citationSuperseded as string)
                  : (t.citationSynthetic as string)}
            </span>
          </header>
          <p>{active.excerpt}</p>
          <p className="citation-source" dir="ltr">
            {t.citationSource as string}: {active.id}
          </p>
        </article>
      </div>
    </section>
  );
}
