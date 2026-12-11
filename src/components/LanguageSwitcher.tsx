import React from "react";
import { cn } from "@/src/lib/utils";
import type { Lang } from "../i18n/languages";
import { useI18n } from "../i18n/LanguageContext";

const OPTIONS: { code: Lang; label: string }[] = [
  { code: "vi", label: "VI" },
  { code: "en", label: "EN" },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className={cn(
        "flex items-center rounded-full border border-white/15 bg-black/30 p-1 backdrop-blur-md",
        className
      )}
    >
      {OPTIONS.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium tracking-widest transition-all cursor-pointer",
            lang === code ? "bg-white text-black" : "text-white/60 hover:text-white"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
