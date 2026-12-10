import { useState } from "react";
import { QuickTodo, Scratchpad } from "../src/components";
import type { Locale } from "../src/lib/types";

export function WorkspaceComponentsExample() {
  const [locale, setLocale] = useState<Locale>("en");
  const [typing, setTyping] = useState(false);
  void typing;
  return (
    <main lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <button
        type="button"
        onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
      >
        Toggle locale
      </button>
      <QuickTodo locale={locale} onTypingChange={setTyping} />
      <Scratchpad locale={locale} onTypingChange={setTyping} />
    </main>
  );
}
