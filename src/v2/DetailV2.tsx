import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { projectGalleryImages, useSiteContent } from "../data/useSiteContent";
import { useI18n } from "../i18n/LanguageContext";
import { LanguageSwitcherV2 } from "./LanguageSwitcherV2";
import "./theme.css";

const COPY = {
  vi: { back: "Trang chủ", notFound: "Không tìm thấy trang này.", loading: "Đang tải…", role: "Vai trò", where: "Địa điểm", when: "Thời gian", org: "Đơn vị" },
  en: { back: "Home", notFound: "This page doesn't exist.", loading: "Loading…", role: "Role", where: "Location", when: "Date", org: "Organization" },
};

/** Plain text, blank line = new paragraph, "## " at the start of a paragraph = sub-heading. */
function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-7">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const heading = lines[0].startsWith("## ") ? lines[0].slice(3) : null;
        const body = heading ? lines.slice(1) : lines;
        return (
          <div key={i} className="space-y-3">
            {heading && <h2 className="v2-h3 text-2xl md:text-[1.7rem] pt-4">{heading}</h2>}
            {body.map((line, j) => (
              <p key={j} className="text-[1.075rem] leading-[1.75] text-[var(--ink-2)]">
                {line}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Photo({ src, alt, wide }: { src: string; alt: string; wide: boolean; key?: React.Key }) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className={cn("rounded-[20px] overflow-hidden bg-[var(--line)]", wide ? "md:col-span-2 aspect-[16/9]" : "aspect-[4/3]")}>
      <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover" onError={() => setHidden(true)} />
    </div>
  );
}

export default function DetailV2({ kind }: { kind: "project" | "activity" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { content, ready } = useSiteContent();
  const { lang, tf } = useI18n();
  const c = COPY[lang === "en" ? "en" : "vi"];

  useEffect(() => window.scrollTo(0, 0), [id]);

  const key = id ? decodeURIComponent(id) : "";
  const project = kind === "project" ? content.projects.find((p) => String(p.id) === key) : undefined;
  const activity = kind === "activity" ? content.activities.find((a) => a.id === key) : undefined;

  let eyebrow = "";
  let title = "";
  let body = "";
  let folder = "";
  let count = 0;
  let facts: { label: string; value: string }[] = [];

  if (project) {
    eyebrow = tf(project.category, project.en?.category);
    title = tf(project.title, project.en?.title);
    body = tf(project.longDescription, project.en?.longDescription) || tf(project.description, project.en?.description);
    folder = project.imageFolder;
    count = project.maxImages;
    facts = [
      { label: c.role, value: tf(project.role, project.en?.role) },
      { label: c.org, value: tf(project.organization ?? "", project.en?.organization) },
      { label: c.where, value: tf(project.location, project.en?.location) },
      { label: c.when, value: tf(project.date, project.en?.date) },
    ].filter((f) => f.value);
  } else if (activity) {
    eyebrow = tf(activity.label, activity.en?.label);
    title = tf(activity.title, activity.en?.title);
    body = tf(activity.description, activity.en?.description);
    folder = activity.folder;
    count = activity.maxImages;
  }

  const back = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <div className="v2">
      <header className="sticky top-0 z-40 bg-[var(--mist)]/90 backdrop-blur-md border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
          <button type="button" onClick={back} className="inline-flex items-center gap-2 font-medium hover:text-[var(--jade)] cursor-pointer">
            <ArrowLeft className="w-4 h-4" aria-hidden />
            {c.back}
          </button>
          <LanguageSwitcherV2 />
        </div>
      </header>

      {!ready ? (
        <p className="max-w-6xl mx-auto px-5 md:px-8 py-24 text-[var(--ink-2)]">{c.loading}</p>
      ) : !project && !activity ? (
        <p className="max-w-6xl mx-auto px-5 md:px-8 py-24 text-[var(--ink-2)]">{c.notFound}</p>
      ) : (
        <main>
          <article className="max-w-3xl mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-14">
            {eyebrow && <p className="text-[var(--jade-deep)] font-medium">{eyebrow}</p>}
            <h1 className="v2-display text-[clamp(2.4rem,5.5vw,4.4rem)] mt-3">{title}</h1>
            {facts.length > 0 && (
              <dl className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 border-y border-[var(--line)] py-5">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-sm text-[var(--ink-3)]">{f.label}</dt>
                    <dd className="font-medium mt-0.5">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-10">
              <RichText text={body} />
            </div>
          </article>
          {folder && count > 0 && (
            <section className="max-w-6xl mx-auto px-5 md:px-8 pb-24 grid md:grid-cols-2 gap-5">
              {projectGalleryImages(folder, count).map((src, i) => (
                <Photo key={src} src={src} alt={`${title} ${i + 1}`} wide={i === 0} />
              ))}
            </section>
          )}
        </main>
      )}
    </div>
  );
}
