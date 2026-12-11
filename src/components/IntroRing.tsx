import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../i18n/LanguageContext";

const SEEN_KEY = "quang_portfolio_intro_seen";
const AUTO_CLOSE_MS = 4500;

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shouldShowIntro(): boolean {
  try {
    // "?intro" in the address always shows it (handy for checking)
    if (new URLSearchParams(window.location.search).has("intro")) return true;
    return sessionStorage.getItem(SEEN_KEY) !== "1";
  } catch {
    return true;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}

/**
 * Opening screen: two rotating rings of photos around the name.
 * Plays once per browser session, closes by itself or on click / scroll / key press.
 */
export function IntroRing({ images, name }: { images: string[]; name: string }) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(() => images.length > 0 && shouldShowIntro());
  // Devices with "reduce motion" turned on get the same screen, just without spinning
  const still = useMemo(() => prefersReducedMotion(), []);

  const { outer, inner } = useMemo(() => {
    const pool = shuffle(images);
    const outerCount = Math.min(16, pool.length);
    const outerList = pool.slice(0, outerCount);
    const rest = pool.slice(outerCount);
    const innerList = (rest.length >= 6 ? rest : shuffle(pool)).slice(0, 10);
    return { outer: outerList, inner: innerList };
  }, [images]);

  const close = useCallback(() => {
    setVisible(false);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(close, AUTO_CLOSE_MS);
    const onWheel = () => close();
    const onKey = () => close();
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0]?.clientY ?? 0);
    const onTouchMove = (e: TouchEvent) => {
      if (Math.abs((e.touches[0]?.clientY ?? 0) - touchY) > 30) close();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [visible, close]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] overflow-hidden cursor-pointer select-none"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, hsl(201 70% 20%) 0%, hsl(201 90% 9%) 45%, #01070c 100%)",
          }}
          onClick={close}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }}
        >
          <motion.div
            className="absolute left-1/2 top-1/2 intro-ring-box"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ scale: 2.6, opacity: 0, transition: { duration: 0.9, ease: [0.65, 0, 0.35, 1] } }}
          >
            <Ring list={outer} radius={0.41} tile={0.17} className={still ? "" : "intro-spin"} />
            <Ring list={inner} radius={0.3} tile={0.1} className={still ? "" : "intro-spin-reverse"} faded />
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
              style={{
                width: "calc(var(--ring) * 0.52)",
                height: "calc(var(--ring) * 0.52)",
                background: "radial-gradient(circle, rgba(1,12,20,0.85) 0%, rgba(1,12,20,0.55) 55%, rgba(1,12,20,0) 72%)",
              }}
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <motion.p
                className="text-[10px] md:text-xs uppercase tracking-[0.4em] text-white/50 mb-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.8 } }}
              >
                Portfolio
              </motion.p>
              <motion.h1
                className="font-display text-white text-3xl sm:text-4xl lg:text-5xl leading-none tracking-tight"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.8, duration: 0.9 } }}
              >
                {name}
              </motion.h1>
              <motion.p
                className="mt-4 max-w-[16rem] md:max-w-xs text-xs md:text-sm text-white/55 leading-relaxed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 1.2, duration: 0.9 } }}
              >
                {t("intro.tagline")}
              </motion.p>
            </div>
          </motion.div>

          <motion.p
            className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] uppercase tracking-[0.35em] text-white/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 1.6 } }}
          >
            {t("intro.hint")}
          </motion.p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            className="absolute top-6 right-6 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs tracking-widest uppercase text-white/70 hover:text-white hover:border-white/50 transition-all cursor-pointer backdrop-blur-md"
          >
            {t("intro.skip")}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Ring({
  list,
  radius,
  tile,
  className,
  faded,
}: {
  list: string[];
  /** Ring radius as a fraction of the ring box size */
  radius: number;
  /** Tile width as a fraction of the ring box size */
  tile: number;
  className: string;
  faded?: boolean;
}) {
  const n = list.length || 1;
  return (
    <div className={`absolute inset-0 ${className}`}>
      {list.map((src, i) => {
        const angle = (360 / n) * i;
        return (
          <div
            key={`${src}-${i}`}
            className="absolute left-1/2 top-1/2"
            style={{
              width: `calc(var(--ring) * ${tile})`,
              height: `calc(var(--ring) * ${tile * 0.68})`,
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(var(--ring) * -${radius}))`,
            }}
          >
            <motion.img
              src={src}
              alt=""
              draggable={false}
              className={`w-full h-full object-cover rounded-xl md:rounded-2xl border border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.55)] ${
                faded ? "opacity-60" : "opacity-90"
              }`}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{
                opacity: faded ? 0.6 : 0.9,
                scale: 1,
                transition: { delay: 0.15 + i * 0.04, duration: 0.6, ease: "easeOut" },
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
