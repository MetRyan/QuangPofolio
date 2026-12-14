/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Mail, MapPin } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import ProjectDetailsPage from "./ProjectDetails";
import ActivityDetailsPage from "./ActivityDetails";
import AdminPage from "./Admin";
import { ChatAssistant } from "./components/ChatAssistant";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { IntroRing } from "./components/IntroRing";
import { LanguageProvider, useI18n } from "./i18n/LanguageContext";
import type {
  ActivityContent,
  BeyondWorkspaceContent,
  CuratedMomentsContent,
  AboutContent,
  ProjectContent,
  AwardItem,
  SiteSettings,
  SkillsContent,
  SkillItem,
} from "./data/types";
import { curatedImageList, useSiteContent } from "./data/useSiteContent";

// --- Types ---
interface Project {
  en?: ProjectContent["en"];
  organization?: string;
  id: number;
  title: string;
  subtitle: string;
  role: string;
  category: string;
  description: string;
  imageUrl: string;
}

const SOCIAL_LINKS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/sapios-error/" },
  { name: "Facebook", href: "https://www.facebook.com/trannhat.quang.311/" },
  { name: "Instagram", href: "https://www.instagram.com/sapios_error/?hl=en" },
];

// --- Components ---

const VoyagerGallery = ({ curated }: { curated: CuratedMomentsContent }) => {
  const { tx } = useI18n();
  const allImages = curatedImageList(curated.folder, curated.maxImages, curated.hiddenImages);
  const [errorSet, setErrorSet] = useState<Set<number>>(new Set());
  const images = allImages.filter((_, i) => !errorSet.has(i));

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [step, setStep] = useState(300);

  useEffect(() => {
    const handleResize = () => {
      setStep(window.innerWidth < 768 ? 150 : 300);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleNext = () => {
    if (images.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = () => {
    if (images.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  useEffect(() => {
    if (activeIndex >= images.length) setActiveIndex(0);
  }, [images.length, activeIndex]);

  useEffect(() => {
    if (isHovered || images.length === 0) return;
    const interval = setInterval(() => {
      handleNext();
    }, 4500);
    return () => clearInterval(interval);
  }, [isHovered, images.length]);

  return (
    <section 
      className="py-24 bg-black/40 border-t border-white/5 relative overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="max-w-7xl mx-auto px-6 mb-12 flex justify-between items-end">
        <div className="space-y-2 text-left">
          <span className="text-xs font-mono uppercase tracking-[0.3em] text-white/30">{tx(curated.label)}</span>
          <h3 className="font-display text-2xl md:text-4xl text-white">{tx(curated.title)}</h3>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handlePrev}
            className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-white/30 text-white transition-all cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft size={18} />
          </button>
          <button 
            onClick={handleNext}
            className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-white/30 text-white transition-all cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* 3D Perspective Card Container */}
      <div className="relative h-[480px] md:h-[560px] w-full flex items-center justify-center overflow-hidden" style={{ perspective: "1200px" }}>
        <div className="relative w-full max-w-[280px] md:max-w-[340px] h-[380px] md:h-[460px] flex items-center justify-center">
          {images.map((imgUrl, idx) => {
            let offset = idx - activeIndex;
            const halfLength = images.length / 2;
            
            if (offset > halfLength) offset -= images.length;
            if (offset < -halfLength) offset += images.length;

            const isCenter = offset === 0;
            const isVisible = Math.abs(offset) <= 3;

            if (!isVisible) return null;

            // Compute 3D values based on offset distance to look majestic and fanned out beautifully
            const rotateY = offset * -18;
            const translateZ = Math.abs(offset) * -120;
            const translateX = offset * step;
            const scale = 1 - Math.abs(offset) * 0.12;
            const opacity = 1 - Math.abs(offset) * 0.22;
            const zIndex = 10 - Math.abs(offset);

            return (
              <motion.div
                key={idx}
                style={{
                  transformStyle: "preserve-3d",
                }}
                animate={{
                  x: translateX,
                  scale: scale,
                  rotateY: rotateY,
                  z: translateZ,
                  opacity: opacity,
                  zIndex: zIndex,
                }}
                transition={{
                  type: "spring",
                  stiffness: 120,
                  damping: 18,
                }}
                onClick={() => {
                  if (!isCenter) setActiveIndex(idx);
                }}
                className={cn(
                  "absolute inset-0 w-full h-full rounded-[2.5rem] overflow-hidden border border-white/10 cursor-pointer shadow-2xl transition-all duration-300",
                  isCenter ? "shadow-white/[0.05]" : "hover:border-white/20"
                )}
              >
                <img
                  src={imgUrl}
                  alt={`Highlight moment ${idx + 1}`}
                  className="w-full h-full object-cover select-none pointer-events-none"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    setErrorSet((prev) => new Set(prev).add(allImages.indexOf(imgUrl)));
                  }}
                />
                <div className={cn(
                  "absolute inset-0 transition-opacity duration-500",
                  isCenter 
                    ? "bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-100" 
                    : "bg-black/50 hover:bg-black/40 opacity-100"
                )} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const AwakenedLeadersCard = ({ imgUrl, idx, rot, yOff }: { imgUrl: string; idx: number; rot: number; yOff: number; key?: React.Key }) => {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <motion.div
      className="flex-shrink-0 w-[190px] md:w-[280px] h-[260px] md:h-[400px] rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.75)] snap-center bg-zinc-950 relative cursor-pointer"
      animate={{ rotate: rot, y: yOff }}
      whileHover={{ scale: 1.05, rotate: 0, y: yOff - 15, borderColor: "rgba(255,255,255,0.3)", zIndex: 30 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <img
        src={imgUrl}
        alt={`Awakened Leaders ${idx + 1}`}
        className="w-full h-full object-cover select-none pointer-events-none opacity-85 hover:opacity-100 transition-opacity duration-300"
        referrerPolicy="no-referrer"
        onError={() => setHidden(true)}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
    </motion.div>
  );
};

const AwakenedLeadersGallery = ({
  folder,
  maxImages,
  hiddenImages,
  galleryLabel,
}: {
  folder: string;
  maxImages: number;
  hiddenImages: number[];
  galleryLabel: string;
}) => {
  const images = curatedImageList(folder, maxImages, hiddenImages);

  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Nghệ thuật xoay lệch và độ lệch trục Y so le (staggered) tạo cảm giác cực kỳ sang trọng và tự nhiên như tạp chí thời trang
  const rotations = [-5, 4, -2, 3, -4, 2, -3, 5, -1, 4];
  const yOffsets = [16, -12, 22, -14, 10, -18, 14, -8, 18, -12];

  const handleNext = () => {
    if (containerRef.current) {
      const cardWidth = window.innerWidth < 768 ? 214 : 320; // card width + gap
      containerRef.current.scrollBy({ left: cardWidth, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    if (containerRef.current) {
      const cardWidth = window.innerWidth < 768 ? 214 : 320; // card width + gap
      containerRef.current.scrollBy({ left: -cardWidth, behavior: "smooth" });
    }
  };

  // Tự động lướt trôi nhẹ nhàng (smooth automatic drift)
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      if (containerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
        if (scrollLeft >= scrollWidth - clientWidth - 20) {
          containerRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          const stepWidth = window.innerWidth < 768 ? 214 : 320;
          containerRef.current.scrollBy({ left: stepWidth, behavior: "smooth" });
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [isHovered]);

  return (
    <div 
      className="space-y-8"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div className="flex justify-between items-center relative z-10">
        <h4 className="text-xs font-mono uppercase tracking-widest text-white/40 pl-4">{galleryLabel}</h4>
        <div className="flex gap-2">
          <button 
            onClick={handlePrev}
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-white/30 text-white transition-all cursor-pointer bg-black/30 backdrop-blur-sm"
            aria-label="Previous image"
          >
            <ChevronLeft size={16} />
          </button>
          <button 
            onClick={handleNext}
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-white/30 text-white transition-all cursor-pointer bg-black/30 backdrop-blur-sm"
            aria-label="Next image"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Container mở rộng tràn viền (dàn rộng ra ngoài viền lề màn hình một chút) */}
      <div className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] px-4 md:px-12 overflow-visible">
        <div 
          ref={containerRef}
          className="flex gap-6 md:gap-10 overflow-x-auto py-12 px-12 scroll-smooth no-scrollbar snap-x snap-mandatory"
        >
          {images.map((imgUrl, idx) => {
            const rot = rotations[idx % rotations.length];
            const yOff = yOffsets[idx % yOffsets.length];

            return (
              <AwakenedLeadersCard key={idx} imgUrl={imgUrl} idx={idx} rot={rot} yOff={yOff} />
            );
          })}
        </div>
      </div>
    </div>
  );
};

const RetreatCard = ({ imgUrl, idx, rot, yOff }: { imgUrl: string; idx: number; rot: number; yOff: number; key?: React.Key }) => {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <motion.div
      className="flex-shrink-0 w-[190px] md:w-[280px] h-[260px] md:h-[400px] rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.75)] snap-center bg-zinc-950 relative cursor-pointer"
      animate={{ rotate: rot, y: yOff }}
      whileHover={{ scale: 1.05, rotate: 0, y: yOff - 15, borderColor: "rgba(255,255,255,0.3)", zIndex: 30 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <img
        src={imgUrl}
        alt={`Activity ${idx + 1}`}
        className="w-full h-full object-cover select-none pointer-events-none opacity-85 hover:opacity-100 transition-opacity duration-300"
        referrerPolicy="no-referrer"
        onError={() => setHidden(true)}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
    </motion.div>
  );
};

const FeatureImage = ({ imgUrl, idx }: { imgUrl: string; idx: number; key?: React.Key }) => {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="group relative aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/10 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
      <img
        src={imgUrl}
        alt={`Activity ${idx + 1}`}
        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500"
        onError={() => setHidden(true)}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
    </div>
  );
};

const ActivityCard = ({
  activity,
  onOpen,
}: {
  activity: ActivityContent;
  onOpen: () => void;
  key?: React.Key;
}) => {
  const { t, tf } = useI18n();
  const [noCover, setNoCover] = useState(false);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group w-full text-left rounded-[2rem] overflow-hidden border border-white/10 bg-white/[0.02] hover:border-white/30 transition-all cursor-pointer flex flex-col"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-950">
        {!noCover && (
          <img
            src={`/assets/projects/${activity.folder}/1.jpg`}
            alt={tf(activity.title, activity.en?.title)}
            loading="lazy"
            className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
            onError={() => setNoCover(true)}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      </div>
      <div className="p-6 space-y-3 flex-1 flex flex-col">
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-white/40 line-clamp-2">
          {tf(activity.label, activity.en?.label)}
        </p>
        <h4 className="font-display text-xl text-white leading-snug line-clamp-3">
          {tf(activity.title, activity.en?.title)}
        </h4>
        <span className="mt-auto pt-2 text-xs text-white/40 group-hover:text-white transition-colors">
          {t("activities.viewDetails")} →
        </span>
      </div>
    </button>
  );
};

const SkillTags = ({ skills }: { skills: SkillsContent }) => {
  const { t, lang } = useI18n();
  const chips = skills.chips.map((c, i) => (lang === "en" && skills.chipsEn?.[i]?.trim() ? skills.chipsEn[i] : c));
  const loose = skills.items.filter((s) => !s.hidden && !s.experienceId);
  if (chips.length === 0 && loose.length === 0) return null;
  return (
    <div id="skills" className="border-t border-white/5 pt-12">
      <p className="text-xs text-white/30 mb-5 tracking-[0.3em] uppercase">{t("skills.label")}</p>
      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-x-2 gap-y-2.5">
          {chips.map((c, i) => (
            <li
              key={`${c}-${i}`}
              className="text-[13px] text-white/75 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03]"
            >
              {c}
            </li>
          ))}
        </ul>
      )}
      {loose.length > 0 && (
        <div className="mt-8 border-t border-white/5">
          {loose.map((item) => (
            <SkillRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

const ExperienceHighlights = ({ items }: { items: SkillItem[] }) => {
  const { t, tf } = useI18n();
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  return (
    <div className="mt-8 pt-6 border-t border-white/10">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group/hl"
      >
        <span className="text-xs uppercase tracking-[0.25em] text-white/50 group-hover/hl:text-white transition-colors">
          {t("experience.highlights")} · {items.length}
        </span>
        <span className="w-8 h-8 shrink-0 rounded-full border border-white/15 flex items-center justify-center text-white/60 group-hover/hl:text-white group-hover/hl:border-white/40 transition-all">
          <ChevronDown size={14} className={cn("transition-transform duration-300", open && "rotate-180")} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ol
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="overflow-hidden"
          >
            {items.map((item, i) => {
              const detail = tf(item.detail, item.en?.detail);
              return (
                <li key={item.id} className="grid grid-cols-[2rem_1fr] gap-2 pt-6">
                  <span className="font-mono text-[11px] text-white/30 pt-1">{String(i + 1).padStart(2, "0")}</span>
                  <div className="space-y-1.5">
                    <p className="text-white font-medium leading-snug">{tf(item.title, item.en?.title)}</p>
                    <p className="text-white/60 text-sm leading-relaxed">{tf(item.summary, item.en?.summary)}</p>
                    {detail && <p className="text-white/40 text-sm leading-relaxed">{detail}</p>}
                  </div>
                </li>
              );
            })}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
};

const SkillRow = ({ item }: { item: SkillItem; key?: React.Key }) => {
  const { t, tf } = useI18n();
  const [open, setOpen] = useState(false);
  const detail = tf(item.detail, item.en?.detail);
  return (
    <div className="py-6 border-b border-white/5 space-y-2">
      <h4 className="font-display text-xl text-white">{tf(item.title, item.en?.title)}</h4>
      <p className="text-white/60 leading-relaxed">{tf(item.summary, item.en?.summary)}</p>
      {detail && (
        <>
          {open && <p className="text-white/45 text-sm leading-relaxed whitespace-pre-line">{detail}</p>}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="text-xs uppercase tracking-widest text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            {open ? t("skills.less") : `${t("skills.more")} +`}
          </button>
        </>
      )}
    </div>
  );
};

const AwardRow = ({ award }: { award: AwardItem; key?: React.Key }) => {
  const { tf } = useI18n();
  const images = Array.from({ length: Math.min(award.maxImages || 0, 3) }, (_, i) => `/assets/projects/${award.folder}/${i + 1}.jpg`);
  return (
    <div className="grid md:grid-cols-[120px_1fr_auto] gap-6 py-8 items-start">
      <p className="font-display text-4xl text-white/30">{award.year}</p>
      <div className="space-y-2 max-w-2xl">
        <h4 className="font-display text-2xl md:text-3xl text-white">{tf(award.title, award.en?.title)}</h4>
        <p className="text-xs uppercase tracking-widest text-white/40 leading-relaxed">{tf(award.issuer, award.en?.issuer)}</p>
        <p className="text-white/60 leading-relaxed">{tf(award.description, award.en?.description)}</p>
      </div>
      {award.folder && images.length > 0 && (
        <div className="flex gap-3">
          {images.map((src, i) => (
            <AwardThumb key={src} src={src} alt={`${award.title} ${i + 1}`} />
          ))}
        </div>
      )}
    </div>
  );
};

const AwardThumb = ({ src, alt }: { src: string; alt: string; key?: React.Key }) => {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <a href={src} target="_blank" rel="noopener noreferrer" className="block w-32 h-24 md:w-40 md:h-28 rounded-2xl overflow-hidden border border-white/10 hover:border-white/40 transition-all">
      <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover" onError={() => setHidden(true)} />
    </a>
  );
};

const ActivityGallery = ({
  folder,
  maxImages,
  galleryLabel,
}: {
  folder: string;
  maxImages: number;
  galleryLabel: string;
}) => {
  const images = Array.from({ length: maxImages }, (_, i) => `/assets/projects/${folder}/${i + 1}.jpg`);

  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const rotations = [-4, 3, -1, 5, -3, 2, -5, 4, -2, 3];
  const yOffsets = [12, -10, 18, -14, 8, -16, 14, -6, 16, -10];

  const handleNext = () => {
    if (containerRef.current) {
      const cardWidth = window.innerWidth < 768 ? 214 : 320;
      containerRef.current.scrollBy({ left: cardWidth, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    if (containerRef.current) {
      const cardWidth = window.innerWidth < 768 ? 214 : 320;
      containerRef.current.scrollBy({ left: -cardWidth, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      if (containerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
        if (scrollLeft >= scrollWidth - clientWidth - 20) {
          containerRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          const stepWidth = window.innerWidth < 768 ? 214 : 320;
          containerRef.current.scrollBy({ left: stepWidth, behavior: "smooth" });
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [isHovered]);

  // Few photos (1–3): show them side by side, large and straight, instead of the scrolling strip
  if (maxImages <= 3) {
    return (
      <div className="space-y-6">
        <h4 className="text-xs font-mono uppercase tracking-widest text-white/40 pl-4">{galleryLabel}</h4>
        <div className={cn("grid gap-6", maxImages > 1 && "md:grid-cols-2", maxImages > 2 && "lg:grid-cols-3")}>
          {images.map((imgUrl, idx) => (
            <FeatureImage key={imgUrl} imgUrl={imgUrl} idx={idx} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div 
      className="space-y-8"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div className="flex justify-between items-center relative z-10">
        <h4 className="text-xs font-mono uppercase tracking-widest text-white/40 pl-4">{galleryLabel}</h4>
        <div className="flex gap-2">
          <button 
            onClick={handlePrev}
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-white/30 text-white transition-all cursor-pointer bg-black/30 backdrop-blur-sm"
            aria-label="Previous image"
          >
            <ChevronLeft size={16} />
          </button>
          <button 
            onClick={handleNext}
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-white/30 text-white transition-all cursor-pointer bg-black/30 backdrop-blur-sm"
            aria-label="Next image"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] px-4 md:px-12 overflow-visible">
        <div 
          ref={containerRef}
          className="flex gap-6 md:gap-10 overflow-x-auto py-12 px-12 scroll-smooth no-scrollbar snap-x snap-mandatory"
        >
          {images.map((imgUrl, idx) => {
            const rot = rotations[idx % rotations.length];
            const yOff = yOffsets[idx % yOffsets.length];

            return (
              <RetreatCard key={idx} imgUrl={imgUrl} idx={idx} rot={rot} yOff={yOff} />
            );
          })}
        </div>
      </div>
    </div>
  );
};

const GlassButton = ({ 
  children, 
  className, 
  variant = 'large',
  onClick
}: { 
  children: React.ReactNode; 
  className?: string; 
  variant?: 'small' | 'large';
  onClick?: () => void;
}) => (
  <button 
    onClick={onClick}
    className={cn(
    "liquid-glass rounded-full text-white transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer",
    variant === 'small' ? "px-6 py-2.5 text-sm" : "px-14 py-5 text-base",
    className
  )}>
    {children}
  </button>
);

const TiltCard = ({
  children,
  className,
  image,
  title,
  badge,
}: {
  children?: React.ReactNode;
  className?: string;
  image?: string;
  title?: string;
  /** Small floating label (only used on the hero portrait) */
  badge?: { label: string; value: string };
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["20deg", "-20deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-20deg", "20deg"]);
  const badgeX = useTransform(mouseXSpring, [-0.5, 0.5], ["-20px", "20px"]);
  const badgeY = useTransform(mouseYSpring, [-0.5, 0.5], ["-20px", "20px"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateY,
        rotateX,
        transformStyle: "preserve-3d",
        perspective: "1000px"
      }}
      className={cn("relative liquid-glass rounded-[2rem] overflow-visible group", className)}
    >
      <div 
        style={{ transform: "translateZ(-20px)" }}
        className="absolute inset-0 bg-white/5 blur-xl rounded-full"
      />

      <div style={{ transform: "translateZ(60px)", transformStyle: "preserve-3d" }} className="w-full h-full relative z-10">
        {image ? (
          <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl">
            <img 
              src={image} 
              alt={title || "Portfolio Image"} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <motion.div 
               style={{ 
                 background: "linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)",
                 transform: useTransform(mouseXSpring, [-0.5, 0.5], ["translateX(-100%)", "translateX(100%)"])
               }}
               className="absolute inset-0 pointer-events-none"
            />
          </div>
        ) : children}
      </div>

      <motion.div 
        style={{ 
          transform: "translateZ(100px)",
          x: useTransform(mouseXSpring, [-0.5, 0.5], ["10px", "-10px"]),
          y: useTransform(mouseYSpring, [-0.5, 0.5], ["10px", "-10px"])
        }}
        className="hidden md:flex absolute -top-10 -right-10 w-24 h-24 liquid-glass rounded-2xl backdrop-blur-3xl border border-white/20 items-center justify-center z-20 pointer-events-none"
      >
         <div className="w-10 h-10 rounded-full border-2 border-white/40 border-dashed animate-spin-slow" />
      </motion.div>

      {badge && (badge.label || badge.value) && (
        <motion.div
          style={{
            transform: "translateZ(40px)",
            x: badgeX,
            y: badgeY,
          }}
          className="absolute -bottom-8 -left-8 px-6 py-4 liquid-glass rounded-xl backdrop-blur-2xl border border-white/10 z-20 pointer-events-none"
        >
          <p className="text-[10px] uppercase tracking-widest text-white/40">{badge.label}</p>
          <p className="text-sm font-display">{badge.value}</p>
        </motion.div>
      )}
    </motion.div>
  );
};

const Home = ({
  projects,
  curated,
  activities,
  about,
  beyondWorkspace,
  site,
  awards,
  skills,
}: {
  skills: SkillsContent;
  site: SiteSettings;
  awards: AwardItem[];
  projects: Project[];
  curated: CuratedMomentsContent;
  activities: ActivityContent[];
  about: AboutContent;
  beyondWorkspace: BeyondWorkspaceContent;
}) => {
  const navigate = useNavigate();
  const { t, tx, tf } = useI18n();
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeOrg, setActiveOrg] = useState<string | null>(null);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const categories = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
  const organizations = Array.from(new Set(projects.map((p) => p.organization ?? "").filter(Boolean)));
  const visibleProjects = projects.filter(
    (p) => (!activeCategory || p.category === activeCategory) && (!activeOrg || p.organization === activeOrg)
  );
  const visibleActivities = activities.filter((a) => !a.hidden);
  const previewCount = Math.max(1, site.activitiesPreviewCount || 6);
  const shownActivities = showAllActivities ? visibleActivities : visibleActivities.slice(0, previewCount);
  const visibleAwards = awards.filter((a) => !a.hidden);
  const activeProject = visibleProjects[activeProjectIndex] ?? visibleProjects[0];

  const selectCategory = (category: string | null) => {
    setActiveCategory(category);
    setActiveProjectIndex(0);
  };
  const selectOrg = (org: string | null) => {
    setActiveOrg(org);
    setActiveProjectIndex(0);
  };

  // Auto-advance logic: Every 5 seconds
  useEffect(() => {
    if (visibleProjects.length === 0) return;
    const timer = setInterval(() => {
      setActiveProjectIndex((prev) => (prev + 1) % visibleProjects.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeProjectIndex, visibleProjects.length]);

  useEffect(() => {
    if (activeProjectIndex >= visibleProjects.length) setActiveProjectIndex(0);
  }, [visibleProjects.length, activeProjectIndex]);

  if (!activeProject) {
    return (
      <div className="relative min-h-screen bg-[hsl(var(--background))] text-white flex items-center justify-center">
        <p className="text-white/40">{t("projects.empty")}</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[hsl(var(--background))] text-left overflow-x-clip">
      {site.introEnabled && <IntroRing images={site.introImages ?? []} name="Trần Nhật Quang" />}
      {/* Video Background */}
      <div className="fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-40 scale-[1.02]">
          <source src="https://d8j0nticm91z4.cloudfront.net/user_38xzZboKVIGWJOttw/XH07IWA1P/hf_20260314_131748_12ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[hsl(var(--background))]" />
      </div>

      <div className="relative z-10">
        <nav className="flex flex-row justify-between items-center px-5 md:px-8 py-4 md:py-6 max-w-7xl mx-auto gap-3">
          <div className="font-display text-2xl md:text-3xl tracking-tight text-white flex items-baseline gap-1 shrink-0">
            Nhật Quang {site.brandTag && <sup className="text-[10px] font-body opacity-60 tracking-wider">{site.brandTag}</sup>}
          </div>
          <div className="hidden lg:flex items-center gap-8">
            {[
              { label: t("nav.home"), href: "#home" },
              { label: t("nav.projects"), href: "#projects" },
              { label: t("nav.beyond"), href: "#gallery" },
              { label: t("nav.about"), href: "#about" },
            ].map((item) => (
              <a key={item.href} href={item.href} className="text-sm text-white/50 hover:text-white transition-colors duration-300 tracking-wide">{item.label}</a>
            ))}
            <a href="/docs/cv.pdf" target="_blank" className="text-xs font-body tracking-[0.2em] uppercase text-white/30 hover:text-white border border-white/10 px-4 py-2 rounded-lg transition-all">{t("nav.resume")}</a>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <LanguageSwitcher />
            <span className="hidden sm:inline-flex">
              <GlassButton variant="small" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>
                {t("nav.connect")}
              </GlassButton>
            </span>
          </div>
        </nav>

        <section id="home" className="px-5 md:px-6 pt-8 md:pt-32 pb-20 md:pb-32 max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-[1fr_400px] gap-12 lg:gap-16 items-start w-full mb-20 md:mb-32">
            <div className="text-left space-y-6 md:space-y-8 pt-4 md:pt-8">
              <h1 className="font-display text-5xl sm:text-7xl lg:text-[100px] leading-[0.95] tracking-[-0.03em] font-normal animate-fade-rise">Trần Nhật Quang</h1>
              <p className="text-white/60 text-base sm:text-xl max-w-xl leading-relaxed animate-fade-rise-delay">"{t("hero.quote")}"</p>
              <div className="animate-fade-rise-delay-2 pt-4">
                <GlassButton onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}>{t("hero.cta")}</GlassButton>
              </div>
            </div>
            <div className="relative animate-fade-rise-delay-2 group/hero">
              <TiltCard
                className="aspect-[3/4] w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[400px] mx-auto"
                title="Nhật Quang"
                image="/assets/avatar.jpg"
                badge={site.heroBadgeHidden ? undefined : { label: tf(site.heroBadgeLabel, site.en?.heroBadgeLabel), value: tf(site.heroBadgeValue, site.en?.heroBadgeValue) }}
              />
              <div className="absolute -bottom-6 -right-6 liquid-glass p-6 rounded-2xl hidden lg:block backdrop-blur-2xl border border-white/10 shadow-2xl z-30 min-w-[200px]">
                 <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">{t("hero.dob")}</p>
                 <p className="text-xl font-display">08/04/2003</p>
              </div>
            </div>
          </div>

          <div id="about" className="grid md:grid-cols-2 gap-16 md:gap-24 items-start border-t border-white/5 pt-16 md:pt-32 text-left">
              <div className="space-y-12">
                <div className="animate-fade-rise">
                  <h2 className="font-display text-5xl text-white mb-8">
                    {tx(about.educationTitleMain) || t("about.educationMain")}{" "}
                    <em className="not-italic text-white/40">{tx(about.educationTitleEm) || t("about.educationEm")}</em>
                  </h2>
                  <div className="space-y-8">
                    {about.education.filter((e) => !e.hidden).map((item, index) => (
                      <div
                        key={item.id}
                        className={cn("group", index > 0 && "border-t border-white/5 pt-8")}
                      >
                        <p className="text-xs text-white/30 mb-1 tracking-widest">{tx(item.period)}</p>
                        <h4 className="text-xl font-display text-white">{tx(item.institution)}</h4>
                        <p className="text-white/50 text-sm">{tx(item.detail)}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {!skills.hidden && <SkillTags skills={skills} />}
              </div>
              <div className="space-y-12 animate-fade-rise">
                <div>
                  <h2 className="font-display text-5xl text-white mb-8">
                    {tx(about.experienceTitleMain) || t("about.experienceMain")}{" "}
                    <em className="not-italic text-white/40">{tx(about.experienceTitleEm) || t("about.experienceEm")}</em>
                  </h2>
                  <div className="space-y-8">
                    {about.experience.filter((e) => !e.hidden).map((item) => (
                      <div
                        key={item.id}
                        className="liquid-glass p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group"
                      >
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                          <MapPin className="w-12 h-12" />
                        </div>
                        <p className="text-xs text-white/30 mb-1 tracking-widest">{tx(item.period)}</p>
                        <h4 className="text-2xl font-display text-white">{tx(item.company)}</h4>
                        <p className="text-white/60 mt-4 leading-relaxed">{tx(item.description)}</p>
                        {!skills.hidden && (
                          <ExperienceHighlights
                            items={skills.items.filter((s) => !s.hidden && s.experienceId === item.id)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          {visibleAwards.length > 0 && (
            <div id="awards" className="border-t border-white/5 mt-16 md:mt-32 pt-16 md:pt-24 text-left">
              <h2 className="font-display text-5xl text-white mb-12">
                {t("awards.titleMain")} <em className="not-italic text-white/40">{t("awards.titleEm")}</em>
              </h2>
              <div className="divide-y divide-white/5 border-y border-white/5">
                {visibleAwards.map((award) => (
                  <AwardRow key={award.id} award={award} />
                ))}
              </div>
            </div>
          )}
        </section>

        <section id="projects" className="py-20 md:py-32 bg-black/40 backdrop-blur-md border-t border-white/5">
          <div className="max-w-7xl mx-auto px-5 md:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-24 gap-6 md:gap-8 text-left">
              <div className="space-y-4">
                <h2 className="font-display text-5xl md:text-7xl text-white">{t("projects.titleMain")} <em className="not-italic text-white/40">{t("projects.titleEm")}</em></h2>
                <div className="h-1 w-24 bg-white/20" />
              </div>
              <p className="text-white/50 max-w-sm text-base md:text-lg leading-relaxed">{t("projects.intro")}</p>
            </div>
            
            {categories.length > 1 && (
              <div className="flex flex-nowrap md:flex-wrap gap-2 md:gap-3 mb-8 md:mb-12 overflow-x-auto no-scrollbar -mx-5 px-5 md:mx-0 md:px-0" role="tablist" aria-label={t("projects.titleMain")}>
                {[null, ...categories].map((category) => {
                  const isActive = activeCategory === category;
                  const count = category ? projects.filter((p) => p.category === category).length : projects.length;
                  return (
                    <button
                      key={category ?? "all"}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectCategory(category)}
                      className={cn(
                        "shrink-0 whitespace-nowrap rounded-full border px-4 md:px-5 py-2.5 text-xs tracking-[0.15em] uppercase transition-all cursor-pointer",
                        isActive
                          ? "bg-white text-black border-white"
                          : "border-white/15 text-white/60 hover:text-white hover:border-white/40"
                      )}
                    >
                      {category ? tf(category, projects.find((p) => p.category === category && p.en?.category)?.en?.category) : t("projects.filterAll")}
                      <span className={cn("ml-2", isActive ? "text-black/50" : "text-white/30")}>{count}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {organizations.length > 1 && (
              <div className="flex flex-wrap items-center gap-3 -mt-6 mb-12">
                <span className="text-[10px] uppercase tracking-[0.3em] text-white/30 mr-2">{t("projects.filterOrg")}</span>
                {[null, ...organizations].map((org) => (
                  <button
                    key={org ?? "all-org"}
                    type="button"
                    onClick={() => selectOrg(org)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-xs transition-all cursor-pointer",
                      activeOrg === org
                        ? "bg-white/90 text-black border-white"
                        : "border-white/10 text-white/50 hover:text-white hover:border-white/30"
                    )}
                  >
                    {org ? tx(org) : t("projects.filterAll")}
                  </button>
                ))}
              </div>
            )}

            {visibleProjects.length === 0 ? (
              <p className="text-white/40">{t("projects.empty")}</p>
            ) : (
            <>
            {/* Phone: swipeable project cards */}
            <div className="lg:hidden -mx-5 px-5 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
              {visibleProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => navigate(`/project/${project.id}`)}
                  className="snap-start shrink-0 w-[84%] sm:w-[60%] text-left rounded-[1.75rem] overflow-hidden border border-white/10 bg-white/[0.04] flex flex-col"
                >
                  <img src={project.imageUrl} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover" />
                  <div className="p-5 space-y-2 flex-1 flex flex-col">
                    <p className="text-[10px] tracking-[0.25em] uppercase text-white/45">{tf(project.category, project.en?.category)}</p>
                    <h4 className="font-display text-2xl text-white leading-snug">{tf(project.title, project.en?.title)}</h4>
                    <p className="text-white/60 text-sm leading-relaxed line-clamp-3">{tf(project.description, project.en?.description)}</p>
                    <span className="mt-auto pt-3 text-xs text-white/70">{t("projects.viewDetails")} →</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="hidden lg:grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-12 lg:gap-24 items-start">
              {/* Project Navigation List */}
              <div className="space-y-4 text-left max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                {visibleProjects.map((project, index) => (
                  <button
                    key={project.id}
                    onClick={() => setActiveProjectIndex(index)}
                    className={cn(
                      "w-full text-left p-6 rounded-2xl transition-all duration-300 border group relative overflow-hidden",
                      activeProjectIndex === index 
                        ? "bg-white/10 border-white/20" 
                        : "bg-transparent border-transparent hover:bg-white/5"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <span className={cn(
                        "text-[10px] font-mono opacity-40 transition-colors",
                        activeProjectIndex === index ? "text-white" : "text-white/20"
                      )}>
                        0{index + 1}
                      </span>
                      <div className="flex-1">
                        <p className={cn(
                          "text-[9px] tracking-[0.3em] uppercase mb-1",
                          activeProjectIndex === index ? "text-white/60" : "text-white/20"
                        )}>
                          {tf(project.category, project.en?.category)}
                        </p>
                        <h4 className={cn(
                          "font-display text-lg transition-colors leading-tight",
                          activeProjectIndex === index ? "text-white" : "text-white/40"
                        )}>
                          {tf(project.title, project.en?.title)}
                        </h4>
                      </div>
                    </div>
                    {activeProjectIndex === index && (
                      <motion.div 
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 5, ease: "linear" }}
                        className="absolute bottom-0 left-0 h-0.5 bg-white origin-left w-full pointer-events-none opacity-20"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Active Project Card Display */}
              <div className="relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="space-y-8 text-left"
                  >
                    <div 
                      onClick={() => navigate(`/project/${activeProject.id}`)} 
                      className="cursor-pointer"
                    >
                      <TiltCard 
                        image={activeProject.imageUrl} 
                        className="aspect-[16/10] w-full" 
                      />
                    </div>
                    
                    <div className="space-y-6 max-w-2xl">
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] font-body tracking-[0.3em] uppercase text-white/40 px-3 py-1 border border-white/10 rounded-full">
                          {tf(activeProject.role, activeProject.en?.role)}
                        </span>
                        {activeProject.organization && (
                          <span className="text-xs text-white/40">{tf(activeProject.organization, activeProject.en?.organization)}</span>
                        )}
                      </div>
                      <h3 className="font-display text-4xl md:text-5xl text-white leading-[1.1]">
                        {tf(activeProject.title, activeProject.en?.title)}
                      </h3>
                      <p className="text-white/60 text-lg leading-relaxed font-light">
                        {tf(activeProject.description, activeProject.en?.description)}
                      </p>
                      <GlassButton variant="small" onClick={() => navigate(`/project/${activeProject.id}`)}>
                        {t("projects.viewDetails")}
                      </GlassButton>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            </>
            )}
          </div>
        </section>

        <VoyagerGallery curated={curated} />

        <section id="gallery" className="py-20 md:py-32 bg-black/60 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 md:px-6 relative z-10">
            <div className="text-center mb-12 md:mb-24 space-y-4 md:space-y-6">
              <h2 className="font-display text-5xl md:text-7xl text-white">
                {tx(beyondWorkspace.titleMain)}{" "}
                <em className="not-italic text-white/40">{tx(beyondWorkspace.titleEm)}</em>
              </h2>
              <p className="text-white/50 text-base md:text-lg max-w-2xl mx-auto">{tx(beyondWorkspace.subtitle)}</p>
            </div>

            {!beyondWorkspace.leadership.hidden && (
            <div className="mb-20 md:mb-32 space-y-10 md:space-y-16">
              <div className="border-l-4 border-white/20 pl-6 space-y-4">
                <span className="text-xs font-mono uppercase tracking-[0.3em] text-white/40">
                  {tx(beyondWorkspace.leadership.label)}
                </span>
                <h3 className="font-display text-2xl md:text-5xl text-white leading-tight">
                  {tx(beyondWorkspace.leadership.title)}
                </h3>
              </div>

              <div className="grid md:grid-cols-2 gap-6 md:gap-12 items-stretch">
                <div className="flex flex-col gap-6 h-full justify-between">
                  <div className="liquid-glass p-6 md:p-8 rounded-[2rem] border border-white/10 space-y-4 flex-grow">
                    <h4 className="text-sm font-mono uppercase tracking-widest text-white/60">
                      {tx(beyondWorkspace.leadership.missionTitle)}
                    </h4>
                    <p className="text-white/80 text-base md:text-lg leading-relaxed font-light whitespace-pre-line">
                      {tx(beyondWorkspace.leadership.missionText)}
                    </p>
                  </div>

                  <div className="liquid-glass p-6 md:p-8 rounded-[2rem] border border-white/10 space-y-4 flex-shrink-0">
                    <h4 className="text-sm font-mono uppercase tracking-widest text-white/60">
                      {tx(beyondWorkspace.leadership.rolesTitle)}
                    </h4>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {beyondWorkspace.leadership.roles.map((role, i) => (
                        <span
                          key={`${role}-${i}`}
                          className="text-xs bg-white/10 hover:bg-white/20 text-white/90 px-4 py-2 rounded-full border border-white/5 transition-all"
                        >
                          {tx(role)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 md:space-y-6 flex flex-col md:h-[480px] min-w-0">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-2 md:pl-4 flex-shrink-0">
                    {tx(beyondWorkspace.leadership.programsTitle)}
                  </h4>
                  <div className="flex md:block gap-4 md:space-y-4 overflow-x-auto md:overflow-x-visible md:overflow-y-auto snap-x snap-mandatory md:snap-none -mx-5 px-5 md:mx-0 md:px-0 md:pr-2 flex-grow no-scrollbar md:custom-scrollbar">
                    {beyondWorkspace.leadership.programs
                      .filter((prog) => !prog.hidden)
                      .map((prog) => (
                        <div
                          key={prog.id}
                          className="snap-start shrink-0 w-[82%] md:w-auto liquid-glass p-6 rounded-2xl border border-white/5 hover:border-white/25 transition-all space-y-2"
                        >
                          <h5 className="font-display text-lg text-white font-medium">{tx(prog.title)}</h5>
                          <p className="text-white/60 text-sm leading-relaxed font-light">{tx(prog.desc)}</p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              <AwakenedLeadersGallery
                folder={beyondWorkspace.leadership.folder}
                maxImages={beyondWorkspace.leadership.maxImages}
                hiddenImages={beyondWorkspace.leadership.hiddenImages}
                galleryLabel={tx(beyondWorkspace.leadership.galleryLabel)}
              />
            </div>
            )}
            <div className="border-l-4 border-white/20 pl-6 space-y-4">
                <span className="text-xs font-mono uppercase tracking-[0.3em] text-white/40">{t("beyond.otherActivities")}</span>
                <h3 className="font-display text-2xl md:text-5xl text-white leading-tight">
                  {t("beyond.sportIntro")}
                </h3>
              </div>
            {/* Layer 2: Thể Thao & Phong Cách Sống */}
            <div className="space-y-12 md:border-t border-white/5 pt-8 md:pt-16">
              <div className="flex md:grid md:grid-cols-4 gap-4 md:gap-6 md:auto-rows-[300px] overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-5 px-5 md:mx-0 md:px-0 no-scrollbar">
                <div className="snap-start shrink-0 w-[72%] h-[340px] md:w-auto md:h-auto md:col-span-2 md:row-span-2">
                  <TiltCard image="/assets/gallery/rugby3.jpg" className="w-full h-full">
                    <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/80 to-transparent">
                      <p className="text-xs uppercase tracking-widest text-white/60">Sport</p>
                      <p className="text-2xl font-display text-white">Rugby Enthusiast</p>
                    </div>
                  </TiltCard>
                </div>
                <div className="snap-start shrink-0 w-[72%] h-[340px] md:w-auto md:h-auto md:col-span-2 md:row-span-1"><TiltCard image="/assets/gallery/trekking4.jpg" className="w-full h-full" /></div>
                <div className="snap-start shrink-0 w-[72%] h-[340px] md:w-auto md:h-auto md:col-span-1 md:row-span-1"><TiltCard image="/assets/gallery/running1.jpg" className="w-full h-full" /></div>
                <div className="snap-start shrink-0 w-[72%] h-[340px] md:w-auto md:h-auto md:col-span-1 md:row-span-1"><TiltCard image="/assets/gallery/running2.jpg" className="w-full h-full" /></div>
                <div className="snap-start shrink-0 w-[72%] h-[340px] md:w-auto md:h-auto md:col-span-2 md:row-span-1"><TiltCard image="/assets/gallery/activity5.jpg" className="w-full h-full" /></div>
                <div className="hidden md:block md:col-span-2 md:row-span-1">
                   <div className="liquid-glass w-full h-full rounded-[2rem] flex flex-col items-center justify-center p-8 text-center border border-white/5">
                      <p className="font-display text-3xl text-white mb-2 italic">Life in Motion</p>
                      <p className="text-white/40 text-sm">{t("beyond.lifeInMotionDesc")}</p>
                   </div>
                </div>
              </div>
            </div>

            {/* Activities: compact card grid, newest first (order set in /admin) */}
            {visibleActivities.length > 0 && (
              <div className="border-t border-white/5 pt-16 md:pt-24 mt-16 md:mt-24 space-y-8 md:space-y-12">
                <div className="border-l-4 border-white/20 pl-6 space-y-2">
                  <span className="text-xs font-mono uppercase tracking-[0.3em] text-white/40">{t("activities.label")}</span>
                  <h3 className="font-display text-2xl md:text-5xl text-white leading-tight">{t("activities.title")}</h3>
                </div>
                <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory -mx-5 px-5 sm:mx-0 sm:px-0 no-scrollbar">
                  {visibleActivities.map((activity, index) => (
                    <div
                      key={activity.id}
                      className={cn(
                        "snap-start shrink-0 w-[80%] sm:w-auto flex",
                        !showAllActivities && index >= previewCount && "sm:hidden"
                      )}
                    >
                      <ActivityCard
                        activity={activity}
                        onOpen={() => navigate(`/activity/${encodeURIComponent(activity.id)}`)}
                      />
                    </div>
                  ))}
                </div>
                {visibleActivities.length > previewCount && (
                  <div className="hidden sm:flex justify-center">
                    <GlassButton variant="small" onClick={() => setShowAllActivities((v) => !v)}>
                      {showAllActivities
                        ? t("activities.less")
                        : `${t("activities.more")} (${visibleActivities.length - previewCount})`}
                    </GlassButton>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section id="contact" className="py-20 md:py-32 bg-black border-t border-white/5 relative">
          <div className="max-w-7xl mx-auto px-5 md:px-6 grid md:grid-cols-2 gap-12 md:gap-24 items-center">
            <div className="space-y-8">
              <h2 className="font-display text-5xl md:text-8xl text-white leading-[0.9]">{t("contact.titleMain")} <br/> <em className="not-italic text-white/40">{t("contact.titleEm")}</em></h2>
              <p className="text-white/50 text-base md:text-xl max-w-md">{t("contact.intro")}</p>
              <div className="flex flex-col gap-4 text-white/80">
                <a href="mailto:quangtnh.asi@gmail.com" className="flex items-center gap-4 group"><div className="w-12 h-12 shrink-0 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all"><Mail className="w-5 h-5" /></div><span className="break-all">quangtnh.asi@gmail.com</span></a>
                <div className="flex items-center gap-4 group"><div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all"><MapPin className="w-5 h-5" /></div><span>Ho Chi Minh City, Vietnam</span></div>
              </div>
              <div className="space-y-4 pt-4">
                <p className="text-xs uppercase tracking-[0.3em] text-white/40">{t("contact.follow")}</p>
                <div className="flex flex-wrap gap-3">
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-white/80 hover:bg-white hover:text-black transition-all"
                    >
                      {social.name}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <form
              className="liquid-glass p-6 md:p-12 rounded-[2rem] space-y-6 md:space-y-8"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const name = String(f.get("name") ?? "").trim();
                const from = String(f.get("email") ?? "").trim();
                const msg = String(f.get("message") ?? "").trim();
                const subject = `Website – ${name || from || "Liên hệ"}`;
                const body = `${msg}\n\n— ${name}${from ? ` (${from})` : ""}`;
                window.location.href = `mailto:quangtnh.asi@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              }}
            >
               <h4 className="text-2xl font-display">{t("contact.formTitle")}</h4>
               <div className="space-y-4">
                  <input name="name" type="text" placeholder={t("contact.name")} className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-white/30 transition-colors" />
                  <input name="email" type="email" placeholder={t("contact.email")} className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-white/30 transition-colors" />
                  <textarea name="message" required placeholder={t("contact.message")} rows={4} className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-white/30 transition-colors" />
                  <button type="submit" className="w-full bg-white text-black font-medium py-4 md:py-5 rounded-xl hover:bg-white/90 transition-all cursor-pointer">{t("contact.send")}</button>
               </div>
            </form>
          </div>
          <footer className="mt-20 md:mt-32 pt-10 md:pt-12 border-t border-white/5 max-w-7xl mx-auto px-5 md:px-6 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8 pb-10 md:pb-12 text-center">
            <div className="font-display text-2xl">Nhật Quang</div>
            <div className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-white/30 flex items-center justify-center gap-2">
          {t("footer.copy")}
          <div className="w-1 h-1 rounded-full bg-green-500/40 animate-pulse" />
        </div>
            <div className="flex gap-8 text-white/40 text-xs tracking-widest uppercase">
              {SOCIAL_LINKS.map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">{social.name}</a>
              ))}
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
};

export default function App() {
  const [mounted, setMounted] = useState(false);
  const { content, ready } = useSiteContent();

  useEffect(() => {
    setMounted(true);
  }, []);

  const projects: Project[] = content.projects
    .filter((p: ProjectContent) => !p.hidden)
    .map((p: ProjectContent) => ({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      role: p.role,
      category: p.category,
      description: p.description,
      imageUrl: p.imageUrl,
      organization: p.organization,
      en: p.en,
    }));

  if (!mounted || !ready) return null;

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              projects={projects}
              curated={content.curatedMoments}
              activities={content.activities}
              site={content.site}
              skills={content.skills}
              awards={content.awards}
              about={content.about}
              beyondWorkspace={content.beyondWorkspace}
            />
          }
        />
        <Route path="/project/:id" element={<ProjectDetailsPage />} />
        <Route path="/activity/:id" element={<ActivityDetailsPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
      <ChatAssistant />
    </Router>
  );
}
