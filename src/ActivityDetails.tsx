import { motion } from "motion/react";
import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { cn } from "@/src/lib/utils";
import { projectGalleryImages, useSiteContent } from "./data/useSiteContent";
import { useI18n } from "./i18n/LanguageContext";

const GalleryImage = ({ img, alt, i }: { img: string; alt: string; i: number; key?: React.Key }) => {
  const [hasError, setHasError] = useState(false);
  if (hasError) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(i, 6) * 0.05 }}
      className={cn("liquid-glass rounded-[2rem] overflow-hidden aspect-[4/3]", i === 0 && "md:col-span-2 aspect-[16/9]")}
    >
      <img
        src={img}
        alt={`${alt} - ${i + 1}`}
        loading={i > 1 ? "lazy" : undefined}
        className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
        onError={() => setHasError(true)}
      />
    </motion.div>
  );
};

/** Plain text with blank lines between paragraphs; lines starting with "## " become sub-headings. */
const RichText = ({ text }: { text: string }) => {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-8">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const heading = lines[0].startsWith("## ") ? lines[0].slice(3) : null;
        const body = heading ? lines.slice(1) : lines;
        return (
          <div key={i} className="space-y-3">
            {heading && <h3 className="font-display text-2xl md:text-3xl text-white leading-snug">{heading}</h3>}
            {body.map((line, j) => (
              <p key={j} className="text-white/65 text-lg leading-relaxed font-light">
                {line}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default function ActivityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { content, ready } = useSiteContent();
  const { t, tf } = useI18n();

  const activity = id ? content.activities.find((a) => a.id === decodeURIComponent(id)) : null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        {t("projects.loading")}
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-display text-white/40 italic">{t("projects.notFound")}</h2>
          <button onClick={() => navigate("/")} className="text-white hover:underline underline-offset-4 cursor-pointer">
            {t("projects.backHome")}
          </button>
        </div>
      </div>
    );
  }

  const title = tf(activity.title, activity.en?.title);
  const images = projectGalleryImages(activity.folder, activity.maxImages);

  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="fixed top-0 inset-x-0 z-50 p-4 md:p-8 flex justify-between items-center pointer-events-none">
        <button
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
          aria-label={t("projects.backHome")}
          className="pointer-events-auto liquid-glass bg-black/70 backdrop-blur-md w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center hover:scale-110 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </nav>

      <section className="pt-24 md:pt-40 pb-12 md:pb-16 px-5 md:px-8 max-w-5xl mx-auto space-y-6 md:space-y-8">
        <p className="text-xs font-mono uppercase tracking-[0.3em] text-white/40">
          {tf(activity.label, activity.en?.label)}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl md:text-6xl leading-[1.05] tracking-tight">{title}</h1>
        <RichText text={tf(activity.description, activity.en?.description)} />
      </section>

      <section className="px-5 md:px-8 pb-20 md:pb-32 max-w-7xl mx-auto">
        <p className="text-xs font-mono uppercase tracking-widest text-white/40 mb-6">
          {tf(activity.galleryLabel, activity.en?.galleryLabel)}
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          {images.map((img, i) => (
            <GalleryImage key={img} img={img} alt={title} i={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
