import { useEffect, useState } from "react";
import {
  AxoGreeting,
  KnowledgeCitation,
  ModelAuthorization,
  QuickTodo,
  Scratchpad,
} from "./components";
import { copy } from "./lib/copy";
import type { Locale } from "./lib/types";

function readLocale(): Locale {
  try {
    return window.localStorage.getItem("iow-public-locale") === "en"
      ? "en"
      : "ar";
  } catch {
    return "ar";
  }
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(readLocale);
  const [dark, setDark] = useState(false);
  const [activelyTyping, setActivelyTyping] = useState(false);
  const t = copy[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      window.localStorage.setItem("iow-public-locale", locale);
    } catch {
      /* storage may be unavailable */
    }
  }, [dark, locale]);

  const typingBoundary = {
    onFocusCapture: () => setActivelyTyping(true),
    onBlurCapture: (event: React.FocusEvent<HTMLDivElement>) => {
      const next = event.relatedTarget as HTMLElement | null;
      if (!next?.matches("input, textarea")) setActivelyTyping(false);
    },
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label={t.title as string}>
          <span className="brand-mark" aria-hidden="true">
            i
          </span>
          <span>
            <strong>{t.title as string}</strong>
            <small>OPERATIONS / WORKSPACE</small>
          </span>
        </a>
        <nav
          className="toolbar"
          aria-label={locale === "ar" ? "إعدادات العرض" : "Display settings"}
        >
          <fieldset className="toggle-group">
            <legend className="sr-only">{t.locale as string}</legend>
            <button
              type="button"
              aria-pressed={locale === "ar"}
              onClick={() => setLocale("ar")}
            >
              عربي
            </button>
            <button
              type="button"
              aria-pressed={locale === "en"}
              onClick={() => setLocale("en")}
            >
              EN
            </button>
          </fieldset>
          <button
            className="theme-button"
            type="button"
            aria-label={`${t.theme as string}: ${dark ? (t.light as string) : (t.dark as string)}`}
            onClick={() => setDark((value) => !value)}
          >
            <span aria-hidden="true">{dark ? "☼" : "◐"}</span>
            <span className="theme-label">
              {dark ? (t.light as string) : (t.dark as string)}
            </span>
          </button>
          <span className="user-mark" aria-hidden="true">
            SM
          </span>
        </nav>
      </header>

      <main id="home" className="page-content">
        <section className="page-intro">
          <div>
            <p className="eyebrow">
              {locale === "ar"
                ? "مساحة العمل · عرض تفاعلي"
                : "WORKSPACE · INTERACTIVE DEMO"}
            </p>
            <h1>{t.title as string}</h1>
            <p className="intro-text">{t.subtitle as string}</p>
          </div>
          <span className="synthetic-tag">
            <i aria-hidden="true" />
            {t.sample as string}
          </span>
        </section>

        <AxoGreeting locale={locale} activelyTyping={activelyTyping} />

        <div className="section-title">
          <span className="section-number">01—02</span>
          <h2>{t.components as string}</h2>
          <span className="section-rule" />
        </div>
        <div className="workspace-grid">
          <div {...typingBoundary}>
            <QuickTodo locale={locale} onTypingChange={setActivelyTyping} />
          </div>
          <div {...typingBoundary}>
            <Scratchpad locale={locale} onTypingChange={setActivelyTyping} />
          </div>
        </div>
        <div className="workspace-grid secondary-grid">
          <KnowledgeCitation locale={locale} />
          <ModelAuthorization locale={locale} />
        </div>
        <footer className="page-footer">
          <span>SALEH MUKHRISH</span>
          <span>
            INTELLIGENT OPERATIONS WORKSPACE <b>·</b> COMPONENT SHOWCASE
          </span>
        </footer>
      </main>
    </div>
  );
}
