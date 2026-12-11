import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LANGS, LANG_STORAGE_KEY, type Lang } from "./languages";
import { PHRASES, UI, type UiKey } from "./ui";
import { CONTENT_EN } from "./contentEn";

const ACTIVE_LANGS: readonly Lang[] = ["vi", "en"];
const normalize = (text: string) => text.split(/\s+/).filter(Boolean).join(" ");

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: UiKey) => string;
  tx: (text: string | undefined | null) => string;
  /** Vietnamese text + optional English text typed in /admin. */
  tf: (vi: string | undefined | null, en?: string | null) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLang(): Lang {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw && (ACTIVE_LANGS as readonly string[]).includes(raw)) return raw as Lang;
  } catch {
    /* ignore */
  }
  return "vi";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("vi");

  useEffect(() => {
    setLangState(readStoredLang());
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    localStorage.setItem(LANG_STORAGE_KEY, next);
    document.documentElement.lang = next === "zh" ? "zh-CN" : next;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
  }, [lang]);

  const t = useCallback((key: UiKey) => UI[key]?.[lang] ?? UI[key]?.vi ?? key, [lang]);

  const tx = useCallback(
    (text: string | undefined | null) => {
      if (!text) return "";
      if (lang === "vi") return text;
      const phrase = PHRASES[text]?.[lang];
      if (phrase) return phrase;
      if (lang === "en") return CONTENT_EN[normalize(text)] ?? text;
      return text;
    },
    [lang]
  );

  const tf = useCallback(
    (vi: string | undefined | null, en?: string | null) => {
      if (lang === "en" && en && en.trim()) return en;
      return tx(vi);
    },
    [lang, tx]
  );

  const value = useMemo(() => ({ lang, setLang, t, tx, tf }), [lang, setLang, t, tx, tf]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: "vi" as Lang,
      setLang: () => undefined,
      t: (key: UiKey) => UI[key].vi,
      tx: (text: string | undefined | null) => text ?? "",
      tf: (vi: string | undefined | null) => vi ?? "",
    };
  }
  return ctx;
}
