import { useEffect, useState } from "react";
import { copy } from "../lib/copy";
import type { Locale } from "../lib/types";

export interface AxoGreetingProps {
  locale: Locale;
  displayName?: string;
  activelyTyping?: boolean;
  intervalMs?: number;
}

export function AxoGreeting({
  locale,
  displayName = "",
  activelyTyping = false,
  intervalMs = 3000,
}: AxoGreetingProps) {
  const t = copy[locale];
  const name = displayName.trim().split(/\s+/)[0] ?? "";
  const [index, setIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const messages = t.greeting as string[];
  const paused =
    manualPaused || hovered || focused || activelyTyping || reducedMotion;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % messages.length),
      intervalMs,
    );
    return () => window.clearInterval(timer);
  }, [intervalMs, messages.length, paused]);

  const toggleLabel = manualPaused ? t.resume : t.pause;
  return (
    <section
      className="welcome-card"
      dir={locale === "ar" ? "rtl" : "ltr"}
      aria-label="AXO greeting"
    >
      <div className="axo-mark" aria-hidden="true">
        <span>A</span>
      </div>
      <div className="welcome-copy">
        <button
          className="greeting-bubble"
          type="button"
          aria-label={toggleLabel}
          aria-pressed={manualPaused}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={() => setManualPaused((value) => !value)}
        >
          {index === 0 && name
            ? (t.greetingNamed as (name: string) => string)(name)
            : messages[index]}
        </button>
        <h2>
          {locale === "ar" ? "ما الذي نعمل عليه؟" : "What can we work on?"}
        </h2>
        <p>
          {locale === "ar" ? "مساعد مساحة عملك" : "Your workspace assistant"}
        </p>
      </div>
      <span className="welcome-presence" aria-hidden="true" />
    </section>
  );
}
