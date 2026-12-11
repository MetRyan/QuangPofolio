import React from "react";
import { useI18n } from "../i18n/LanguageContext";

type Place = {
  id: string;
  x: number;
  y: number;
  city: { vi: string; en: string };
  work: { vi: string; en: string };
  /** where the label sits relative to the dot */
  anchor: "start" | "end";
  dx: number;
  dy: number;
};

// Stylised positions (not to scale): Ho Chi Minh City as the hub, partners around it.
const HUB = { x: 470, y: 430 };
const PLACES: Place[] = [
  {
    id: "helsinki",
    x: 110,
    y: 120,
    city: { vi: "Helsinki, Phần Lan", en: "Helsinki, Finland" },
    work: { vi: "Startups Meet Finland", en: "Startups Meet Finland" },
    anchor: "start",
    dx: 18,
    dy: -16,
  },
  {
    id: "hanoi",
    x: 330,
    y: 250,
    city: { vi: "Hà Nội", en: "Hanoi" },
    work: { vi: "ViGen, NIC, M&A Việt – Nhật", en: "ViGen, NIC, Vietnam–Japan M&A" },
    anchor: "end",
    dx: -18,
    dy: -8,
  },
  {
    id: "shanghai",
    x: 700,
    y: 265,
    city: { vi: "Thượng Hải & Tô Châu", en: "Shanghai & Suzhou" },
    work: { vi: "Evolead Innovators", en: "Evolead Innovators" },
    anchor: "start",
    dx: 18,
    dy: -4,
  },
  {
    id: "korea",
    x: 640,
    y: 105,
    city: { vi: "Seoul & Daejeon, Hàn Quốc", en: "Seoul & Daejeon, Korea" },
    work: { vi: "K-WATER, GreenBio", en: "K-WATER, GreenBio" },
    anchor: "start",
    dx: 18,
    dy: -12,
  },
  {
    id: "tokyo",
    x: 790,
    y: 385,
    city: { vi: "Tokyo, Nhật Bản", en: "Tokyo, Japan" },
    work: { vi: "SiteCatcher", en: "SiteCatcher" },
    anchor: "end",
    dx: -18,
    dy: 34,
  },
  {
    id: "australia",
    x: 800,
    y: 610,
    city: { vi: "Úc", en: "Australia" },
    work: { vi: "Austrade, Fintech & Regtech", en: "Austrade, Fintech & Regtech" },
    anchor: "end",
    dx: -18,
    dy: 34,
  },
];

function arcPath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  // bend the curve sideways, proportionally to its length
  const bend = dist * 0.22;
  const cx = mx - (dy / dist) * bend;
  const cy = my + (dx / dist) * bend;
  return { d: `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`, len: Math.round(dist * 1.15) };
}

export function RouteMap() {
  const { lang } = useI18n();
  const title = lang === "en" ? "Partner countries and cities connected to Ho Chi Minh City" : "Các thành phố và quốc gia đối tác kết nối với TP.HCM";

  return (
    <svg viewBox="0 0 1000 700" role="img" aria-label={title} className="w-full h-auto">
      <title>{title}</title>
      <defs>
        <pattern id="v2-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.5" fill="var(--line)" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="1000" height="700" fill="url(#v2-dots)" />

      {PLACES.map((p, i) => {
        const { d, len } = arcPath(HUB, p);
        return (
          <path
            key={`arc-${p.id}`}
            d={d}
            fill="none"
            stroke="var(--jade)"
            strokeWidth="2"
            strokeLinecap="round"
            className="v2-arc"
            style={{ ["--len" as string]: len, ["--delay" as string]: `${0.35 + i * 0.18}s` } as React.CSSProperties}
          />
        );
      })}

      {PLACES.map((p, i) => (
        <g
          key={`node-${p.id}`}
          className="v2-node"
          style={{ ["--delay" as string]: `${1.1 + i * 0.18}s` } as React.CSSProperties}
        >
          <circle cx={p.x} cy={p.y} r="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
          <text
            x={p.x + p.dx}
            y={p.y + p.dy}
            textAnchor={p.anchor}
            style={{ font: "600 26px 'Bricolage Grotesque', sans-serif", fill: "var(--ink)" }}
          >
            {p.city[lang === "en" ? "en" : "vi"]}
          </text>
          <text
            x={p.x + p.dx}
            y={p.y + p.dy + 26}
            textAnchor={p.anchor}
            style={{ font: "400 19px 'Be Vietnam Pro', sans-serif", fill: "var(--ink-2)" }}
          >
            {p.work[lang === "en" ? "en" : "vi"]}
          </text>
        </g>
      ))}

      <g className="v2-node" style={{ ["--delay" as string]: "0.1s" } as React.CSSProperties}>
        <circle cx={HUB.x} cy={HUB.y} r="26" fill="var(--jade-soft)" />
        <circle cx={HUB.x} cy={HUB.y} r="11" fill="var(--jade)" />
        <text
          x={HUB.x - 60}
          y={HUB.y + 66}
          style={{ font: "700 30px 'Bricolage Grotesque', sans-serif", fill: "var(--ink)" }}
        >
          {lang === "en" ? "Ho Chi Minh City" : "TP. Hồ Chí Minh"}
        </text>
      </g>
    </svg>
  );
}
