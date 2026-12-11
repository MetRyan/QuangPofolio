import React from "react";
import { cn } from "@/src/lib/utils";
import { useI18n } from "../i18n/LanguageContext";
import type { Lang } from "../i18n/languages";

const OPTIONS: { code: Lang; label: string; name: string }[] = [
  { code: "vi", label: "VI", name: "Tiếng Việt" },
  { code: "en", label: "EN", name: "English" },
];

export function LanguageSwitcherV2() {
  const { lang, setLang } = useI18n();
  return (
    <div role="group" aria-label="Language" className="flex rounded-full border border-[var(--line)] bg-[var(--paper)] p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.code}
          type="button"
          title={o.name}
          aria-pressed={lang === o.code}
          onClick={() => setLang(o.code)}
          className={cn(
            "rounded-full px-3 py-1 text-sm font-medium transition-colors cursor-pointer",
            lang === o.code ? "bg-[var(--ink)] text-white" : "text-[var(--ink-2)] hover:text-[var(--ink)]"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
