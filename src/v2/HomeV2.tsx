import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Mail, MapPin } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useI18n } from "../i18n/LanguageContext";
import { LanguageSwitcherV2 } from "./LanguageSwitcherV2";
import { RouteMap } from "./RouteMap";
import { IntroRing } from "../components/IntroRing";
import type { ActivityContent, AwardItem, ProjectContent, SiteContent, SkillItem } from "../data/types";
import "./theme.css";

export const SOCIAL_LINKS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/sapios-error/" },
  { name: "Facebook", href: "https://www.facebook.com/trannhat.quang.311/" },
  { name: "Instagram", href: "https://www.instagram.com/sapios_error/?hl=en" },
];
const EMAIL = "quangtnh.asi@gmail.com";

const COPY = {
  vi: {
    navWork: "Dự án",
    navActivities: "Hoạt động",
    navAbout: "Giới thiệu",
    navContact: "Liên hệ",
    intro:
      "Mình điều phối các chương trình đổi mới sáng tạo, đưa startup, doanh nghiệp và tổ chức Việt Nam ngồi cùng bàn với đối tác Hàn Quốc, Úc, Nhật Bản và Phần Lan.",
    ctaWork: "Xem các dự án",
    ctaContact: "Gửi email",
    workTitle: "Dự án đã thực hiện",
    workIntro: "Chương trình cấp quốc gia và hợp tác quốc tế, từ lúc lên kế hoạch đến ngày diễn ra.",
    all: "Tất cả",
    activitiesTitle: "Hoạt động và ghi chép",
    activitiesIntro: "Những lần ngồi ghế giám khảo, bàn tròn thảo luận và hành trình học hỏi, kèm suy nghĩ sau mỗi chuyến đi.",
    more: (n: number) => `Xem thêm ${n} hoạt động`,
    less: "Thu gọn",
    aboutTitle: "Về Nhật Quang",
    experience: "Kinh nghiệm",
    education: "Học vấn",
    awards: "Giải thưởng",
    highlights: (n: number) => `Năng lực và đóng góp (${n})`,
    beyondTitle: "Ngoài công việc",
    contactTitle: "Cùng làm một chương trình?",
    contactIntro: "Mình luôn sẵn lòng trao đổi về hợp tác, chương trình kết nối và những ý tưởng mới.",
    based: "TP. Hồ Chí Minh, Việt Nam",
    rights: "Trần Nhật Quang",
  },
  en: {
    navWork: "Work",
    navActivities: "Activities",
    navAbout: "About",
    navContact: "Contact",
    intro:
      "I run innovation programmes that bring Vietnamese startups, companies and institutions to the table with partners from Korea, Australia, Japan and Finland.",
    ctaWork: "See the work",
    ctaContact: "Send an email",
    workTitle: "Programmes delivered",
    workIntro: "National programmes and international partnerships, from first plan to the day itself.",
    all: "All",
    activitiesTitle: "Activities and notes",
    activitiesIntro: "Judging panels, roundtables and learning journeys, with what I took away from each.",
    more: (n: number) => `Show ${n} more`,
    less: "Show less",
    aboutTitle: "About Nhat Quang",
    experience: "Experience",
    education: "Education",
    awards: "Awards",
    highlights: (n: number) => `Capabilities and contributions (${n})`,
    beyondTitle: "Outside of work",
    contactTitle: "Building a programme together?",
    contactIntro: "Always happy to talk about partnerships, matching programmes and new ideas.",
    based: "Ho Chi Minh City, Vietnam",
    rights: "Tran Nhat Quang",
  },
};

function yearOf(date: string) {
  const m = date?.match(/(19|20)\d{2}/g);
  return m ? m[m.length - 1] : "";
}

export default function HomeV2({ content }: { content: SiteContent }) {
  const { lang, tf, tx } = useI18n();
  const c = COPY[lang === "en" ? "en" : "vi"];
  const navigate = useNavigate();
  const { site } = content;

  const projects = content.projects.filter((p) => !p.hidden);
  const categories = useMemo(() => Array.from(new Set(projects.map((p) => p.category).filter(Boolean))), [projects]);
  const [category, setCategory] = useState<string | null>(null);
  const shownProjects = category ? projects.filter((p) => p.category === category) : projects;

  const activities = content.activities.filter((a) => !a.hidden);
  const previewCount = Math.max(1, site.activitiesPreviewCount || 6);
  const [allActivities, setAllActivities] = useState(false);
  const shownActivities = allActivities ? activities : activities.slice(0, previewCount);

  const nav = [
    { href: "#work", label: c.navWork },
    { href: "#activities", label: c.navActivities },
    { href: "#about", label: c.navAbout },
    { href: "#contact", label: c.navContact },
  ];

  return (
    <div className="v2">
      {site.introEnabled && <IntroRing images={site.introImages ?? []} name="Trần Nhật Quang" />}

      <header className="sticky top-0 z-40 bg-[var(--mist)]/90 backdrop-blur-md border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-6">
          <a href="#top" className="v2-h3 text-lg">
            Nhật Quang
          </a>
          <nav className="hidden md:flex items-center gap-8 text-[15px] text-[var(--ink-2)]">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-[var(--ink)] transition-colors">
                {n.label}
              </a>
            ))}
          </nav>
          <LanguageSwitcherV2 />
        </div>
      </header>

      <main id="top">
        {/* Hero: name + the map of where the work connects */}
        <section className="max-w-6xl mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-16 md:pb-24 grid lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-14 items-center">
          <div>
            <img
              src="/assets/avatar.jpg"
              alt="Trần Nhật Quang"
              className="w-20 h-20 rounded-full object-cover border-4 border-[var(--paper)] shadow-sm mb-8"
            />
            <h1 className="v2-display text-[clamp(3.2rem,8vw,6.6rem)]">Trần Nhật Quang</h1>
            <p className="mt-6 text-lg md:text-xl text-[var(--ink-2)] max-w-[34rem] leading-relaxed">{c.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#work"
                className="inline-flex items-center rounded-full bg-[var(--ink)] text-white px-6 py-3 font-medium hover:bg-[var(--jade-deep)] transition-colors"
              >
                {c.ctaWork}
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex items-center rounded-full border border-[var(--ink)] px-6 py-3 font-medium hover:bg-[var(--paper)] transition-colors"
              >
                {c.ctaContact}
              </a>
            </div>
          </div>
          <div className="rounded-[28px] bg-[var(--paper)] border border-[var(--line)] p-3 md:p-5">
            <RouteMap />
          </div>
        </section>

        {/* Work */}
        <section id="work" className="scroll-mt-20 bg-[var(--paper)] border-y border-[var(--line)]">
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-xl">
                <h2 className="v2-h2">{c.workTitle}</h2>
                <p className="mt-4 text-[var(--ink-2)]">{c.workIntro}</p>
              </div>
              {categories.length > 1 && (
                <div className="flex flex-wrap gap-2" role="group" aria-label={c.workTitle}>
                  {[null, ...categories].map((cat) => (
                    <button
                      key={cat ?? "all"}
                      type="button"
                      aria-pressed={category === cat}
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "rounded-full px-4 py-2 text-sm border transition-colors cursor-pointer",
                        category === cat
                          ? "bg-[var(--jade)] border-[var(--jade)] text-white"
                          : "border-[var(--line)] text-[var(--ink-2)] hover:border-[var(--ink-3)] hover:text-[var(--ink)]"
                      )}
                    >
                      {cat ? tf(cat, projects.find((p) => p.category === cat && p.en?.category)?.en?.category) : c.all}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ul className="border-t border-[var(--line)]">
              {shownProjects.map((p) => (
                <ProjectRow key={p.id} project={p} onOpen={() => navigate(`/project/${p.id}`)} />
              ))}
            </ul>
          </div>
        </section>

        {/* Activities */}
        {activities.length > 0 && (
          <section id="activities" className="scroll-mt-20 max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
            <div className="max-w-xl mb-12">
              <h2 className="v2-h2">{c.activitiesTitle}</h2>
              <p className="mt-4 text-[var(--ink-2)]">{c.activitiesIntro}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {shownActivities.map((a) => (
                <ActivityCard key={a.id} activity={a} onOpen={() => navigate(`/activity/${encodeURIComponent(a.id)}`)} />
              ))}
            </div>
            {activities.length > previewCount && (
              <div className="mt-14">
                <button
                  type="button"
                  onClick={() => setAllActivities((v) => !v)}
                  className="rounded-full border border-[var(--ink)] px-6 py-3 font-medium hover:bg-[var(--paper)] transition-colors cursor-pointer"
                >
                  {allActivities ? c.less : c.more(activities.length - previewCount)}
                </button>
              </div>
            )}
          </section>
        )}

        {/* About */}
        <section id="about" className="scroll-mt-20 bg-[var(--paper)] border-y border-[var(--line)]">
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28 grid lg:grid-cols-[0.9fr_1.1fr] gap-14">
            <div>
              <h2 className="v2-h2">{c.aboutTitle}</h2>
              <h3 className="v2-h3 text-xl mt-12 mb-5">{c.education}</h3>
              <ul className="space-y-5">
                {content.about.education
                  .filter((e) => !e.hidden)
                  .map((e) => (
                    <li key={e.id}>
                      <p className="font-medium">{tx(e.institution)}</p>
                      <p className="text-[var(--ink-2)] text-[15px]">
                        {tx(e.detail)}, {tx(e.period)}
                      </p>
                    </li>
                  ))}
              </ul>

              {content.awards.some((a) => !a.hidden) && (
                <>
                  <h3 className="v2-h3 text-xl mt-12 mb-5">{c.awards}</h3>
                  <ul className="space-y-6">
                    {content.awards
                      .filter((a) => !a.hidden)
                      .map((a) => (
                        <AwardItemV2 key={a.id} award={a} />
                      ))}
                  </ul>
                </>
              )}
            </div>

            <div>
              <h3 className="v2-h3 text-xl mb-5 lg:mt-[5.2rem]">{c.experience}</h3>
              <div className="space-y-5">
                {content.about.experience
                  .filter((e) => !e.hidden)
                  .map((e) => (
                    <div key={e.id} className="rounded-[22px] border border-[var(--line)] bg-[var(--mist)] p-6 md:p-8">
                      <p className="text-sm text-[var(--ink-3)]">{tx(e.period)}</p>
                      <p className="v2-h3 text-2xl mt-1">{tx(e.company)}</p>
                      <p className="mt-3 text-[var(--ink-2)]">{tx(e.description)}</p>
                      {!content.skills.hidden && (
                        <Highlights
                          label={c.highlights}
                          items={content.skills.items.filter((s) => !s.hidden && s.experienceId === e.id)}
                        />
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>

        {/* Outside of work */}
        <Beyond content={content} title={c.beyondTitle} />

        {/* Contact */}
        <section id="contact" className="scroll-mt-20 bg-[var(--ink)] text-white">
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
            <h2 className="v2-h2 max-w-2xl">{c.contactTitle}</h2>
            <p className="mt-5 text-white/70 max-w-xl text-lg">{c.contactIntro}</p>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-10 inline-flex items-center gap-3 v2-h3 text-2xl md:text-4xl underline decoration-[var(--jade)] decoration-2 underline-offset-8 hover:text-[var(--jade-soft)] transition-colors break-all"
            >
              <Mail className="w-7 h-7 shrink-0" aria-hidden />
              {EMAIL}
            </a>
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-white/75">
              {SOCIAL_LINKS.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-white underline-offset-4 hover:underline">
                  {s.name}
                </a>
              ))}
              <span className="inline-flex items-center gap-2 text-white/50">
                <MapPin className="w-4 h-4" aria-hidden />
                {c.based}
              </span>
            </div>
          </div>
          <footer className="border-t border-white/10">
            <div className="max-w-6xl mx-auto px-5 md:px-8 py-6 text-sm text-white/45">© 2026 {c.rights}</div>
          </footer>
        </section>
      </main>
    </div>
  );
}

function ProjectRow({ project: p, onOpen }: { project: ProjectContent; onOpen: () => void; key?: React.Key }) {
  const { tf } = useI18n();
  const [noImg, setNoImg] = useState(false);
  return (
    <li className="border-b border-[var(--line)]">
      <button
        type="button"
        onClick={onOpen}
        className="group w-full text-left grid grid-cols-[1fr_auto] md:grid-cols-[5rem_1fr_14rem_9rem] gap-x-6 gap-y-1 items-center py-6 md:py-7 cursor-pointer"
      >
        <span className="hidden md:block text-[var(--ink-3)] tabular-nums">{yearOf(p.date)}</span>
        <span className="min-w-0">
          <span className="block v2-h3 text-xl md:text-[1.6rem] group-hover:text-[var(--jade)] transition-colors">
            {tf(p.title, p.en?.title)}
          </span>
          <span className="block text-[15px] text-[var(--ink-2)] mt-1">
            {tf(p.subtitle, p.en?.subtitle)}
            <span className="md:hidden"> {yearOf(p.date) && `(${yearOf(p.date)})`}</span>
          </span>
        </span>
        <span className="hidden md:block text-[15px] text-[var(--ink-2)]">{tf(p.category, p.en?.category)}</span>
        <span className="row-span-2 md:row-span-1 block w-24 md:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-[var(--mist)]">
          {!noImg && (
            <img
              src={p.imageUrl}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setNoImg(true)}
            />
          )}
        </span>
      </button>
    </li>
  );
}

function ActivityCard({ activity: a, onOpen }: { activity: ActivityContent; onOpen: () => void; key?: React.Key }) {
  const { tf } = useI18n();
  const [noImg, setNoImg] = useState(false);
  return (
    <button type="button" onClick={onOpen} className="group text-left cursor-pointer">
      <span className="block aspect-[4/3] rounded-[20px] overflow-hidden bg-[var(--line)]">
        {!noImg && (
          <img
            src={`/assets/projects/${a.folder}/1.jpg`}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            onError={() => setNoImg(true)}
          />
        )}
      </span>
      <span className="block mt-4 text-sm text-[var(--jade-deep)]">{tf(a.label, a.en?.label)}</span>
      <span className="block v2-h3 text-xl mt-1 group-hover:text-[var(--jade)] transition-colors">
        {tf(a.title, a.en?.title)}
      </span>
    </button>
  );
}

function AwardItemV2({ award: a }: { award: AwardItem; key?: React.Key }) {
  const { tf } = useI18n();
  const thumbs = Array.from({ length: Math.min(a.maxImages || 0, 3) }, (_, i) => `/assets/projects/${a.folder}/${i + 1}.jpg`);
  return (
    <li className="grid grid-cols-[3.5rem_1fr] gap-4">
      <span className="v2-h3 text-xl text-[var(--jade)]">{a.year}</span>
      <div>
        <p className="font-medium">{tf(a.title, a.en?.title)}</p>
        <p className="text-[15px] text-[var(--ink-2)]">{tf(a.issuer, a.en?.issuer)}</p>
        <p className="text-[15px] text-[var(--ink-2)] mt-2">{tf(a.description, a.en?.description)}</p>
        {a.folder && thumbs.length > 0 && (
          <div className="flex gap-2 mt-3">
            {thumbs.map((src) => (
              <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="block w-24 h-16 rounded-lg overflow-hidden">
                <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
              </a>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}

function Highlights({ items, label }: { items: SkillItem[]; label: (n: number) => string }) {
  const { tf } = useI18n();
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  return (
    <div className="mt-6 border-t border-[var(--line)] pt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 text-left font-medium cursor-pointer hover:text-[var(--jade)] transition-colors"
      >
        {label(items.length)}
        <ChevronDown size={18} className={cn("shrink-0 transition-transform duration-300", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="overflow-hidden"
          >
            {items.map((s) => (
              <li key={s.id} className="pt-5">
                <p className="font-medium">{tf(s.title, s.en?.title)}</p>
                <p className="text-[15px] text-[var(--ink-2)] mt-1">{tf(s.summary, s.en?.summary)}</p>
                {s.detail && <p className="text-[15px] text-[var(--ink-3)] mt-1">{tf(s.detail, s.en?.detail)}</p>}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function Beyond({ content, title }: { content: SiteContent; title: string }) {
  const { tx, tf } = useI18n();
  const L = content.beyondWorkspace.leadership;
  const photos = [
    "/assets/gallery/trekking4.jpg",
    "/assets/gallery/rugby3.jpg",
    "/assets/gallery/running1.jpg",
    "/assets/gallery/running2.jpg",
    "/assets/gallery/activity5.jpg",
  ];
  return (
    <section className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-14 items-start">
        <div>
          <h2 className="v2-h2">{title}</h2>
          <p className="mt-4 text-[var(--ink-2)] max-w-lg">{tx(content.beyondWorkspace.subtitle)}</p>
          {!L.hidden && (
            <div className="mt-10">
              <h3 className="v2-h3 text-xl">{tx(L.title)}</h3>
              <p className="mt-3 text-[15px] text-[var(--ink-2)] whitespace-pre-line">{tx(L.missionText)}</p>
              {L.roles.length > 0 && (
                <p className="mt-4 text-[15px]">
                  <span className="font-medium">{tx(L.rolesTitle)}: </span>
                  <span className="text-[var(--ink-2)]">{L.roles.map((r) => tx(r)).join(", ")}</span>
                </p>
              )}
            </div>
          )}
        </div>
        <div className="grid grid-cols-6 gap-3 auto-rows-[110px] md:auto-rows-[140px]">
          {photos.map((src, i) => (
            <div
              key={src}
              className={cn(
                "rounded-[18px] overflow-hidden bg-[var(--line)]",
                i === 0 ? "col-span-4 row-span-2" : i === 1 ? "col-span-2 row-span-2" : "col-span-2"
              )}
            >
              <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
