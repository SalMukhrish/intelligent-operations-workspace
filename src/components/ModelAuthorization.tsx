import { useState } from "react";
import { copy } from "../lib/copy";
import type { Locale } from "../lib/types";

export type ModelAuthState = "authorized" | "catalog" | "blocked";

export interface ModelOption {
  id: string;
  label: string;
  state: ModelAuthState;
}

export interface ModelAuthorizationProps {
  locale: Locale;
  models?: ModelOption[];
}

const DEFAULT_MODELS: ModelOption[] = [
  { id: "deepseek-flash", label: "DeepSeek V4.1 Flash", state: "authorized" },
  { id: "openai", label: "OpenAI", state: "catalog" },
  { id: "anthropic", label: "Anthropic", state: "catalog" },
  { id: "blocked-demo", label: "Unavailable path", state: "blocked" },
];

export function ModelAuthorization({
  locale,
  models = DEFAULT_MODELS,
}: ModelAuthorizationProps) {
  const t = copy[locale];
  const [selectedId, setSelectedId] = useState(
    models.find((model) => model.state === "authorized")?.id ?? models[0]?.id,
  );
  const selected = models.find((model) => model.id === selectedId) ?? models[0];

  if (!selected) return null;

  const stateLabel =
    selected.state === "authorized"
      ? (t.modelAuthorized as string)
      : selected.state === "catalog"
        ? (t.modelCatalog as string)
        : (t.modelBlocked as string);

  return (
    <section className="panel model-panel" aria-labelledby="model-heading">
      <header className="panel-heading">
        <div>
          <p className="eyebrow">04 / AUTHORIZATION</p>
          <h2 id="model-heading">{t.modelTitle as string}</h2>
          <p>{t.modelHint as string}</p>
        </div>
        <span className={`status-chip status-${selected.state}`}>
          {stateLabel}
        </span>
      </header>
      <div
        className="model-grid"
        role="listbox"
        aria-label={t.modelTitle as string}
      >
        {models.map((model) => (
          <button
            key={model.id}
            type="button"
            role="option"
            aria-selected={model.id === selected.id}
            className={`model-option${model.id === selected.id ? " is-active" : ""}`}
            onClick={() => setSelectedId(model.id)}
          >
            <strong dir="ltr">{model.label}</strong>
            <small>
              {model.state === "authorized"
                ? (t.modelAuthorized as string)
                : model.state === "catalog"
                  ? (t.modelCatalog as string)
                  : (t.modelBlocked as string)}
            </small>
          </button>
        ))}
      </div>
      <p className="model-note" role="status">
        {selected.state === "authorized"
          ? (t.modelAuthorizedNote as string)
          : selected.state === "catalog"
            ? (t.modelCatalogNote as string)
            : (t.modelBlockedNote as string)}
      </p>
    </section>
  );
}
