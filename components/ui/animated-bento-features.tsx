"use client";

import * as React from "react";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export type BentoFeatureKey =
  | "connect"
  | "performance"
  | "action"
  | "assets"
  | "flow"
  | "reminders"
  | "multilingual";

export interface BentoFeatureCopy {
  title: string;
  description: string;
}

export interface BentoFeaturesProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Section headline */
  heading?: React.ReactNode;
  /** Optional section description below the heading */
  description?: React.ReactNode;
  /** Override the copy of any card */
  features?: Partial<Record<BentoFeatureKey, BentoFeatureCopy>>;
  /** Accent color used by every illustration (any CSS color) */
  accent?: string;
  /** Your mark, shown on the highlighted tiles (defaults to a simple glyph) */
  logo?: React.ReactNode;
  /** Label next to the pulsing dot on the gauge card */
  liveLabel?: string;
  /** Label of the button on the action card */
  actionLabel?: string;
  /** Five chip labels on the flow card */
  flowLabels?: [string, string, string, string, string];
  /** Font stack for the headline and card titles */
  fontFamily?: string;
  /** Optional list of feature cards to exclude */
  excludeFeatures?: BentoFeatureKey[];
}

const DEFAULT_COPY: Record<BentoFeatureKey, BentoFeatureCopy> = {
  connect: {
    title: "AI Voice Doctor Search",
    description:
      "Speak or describe symptoms in Hindi or English to match with verified specialists.",
  },
  performance: {
    title: "Adherence Tracking",
    description:
      "Track daily medicines taken or missed in real time to stay on top of recovery.",
  },
  action: {
    title: "Online & Offline Booking",
    description:
      "Schedule video consultations or in-clinic OPD visits in a single click.",
  },
  assets: {
    title: "Digital Prescriptions",
    description:
      "Doctors generate verified e-prescriptions directly to your account with dosage notes.",
  },
  flow: {
    title: "Synced care, automatically",
    description:
      "Appointments, OPD queues, prescriptions, and dose reminders stay updated in real time.",
  },
  reminders: {
    title: "Dose & OPD Notifications",
    description:
      "Get real-time alerts for daily medicine doses, live OPD turns, and new prescriptions.",
  },
  multilingual: {
    title: "14+ Languages Support",
    description:
      "Switch seamlessly across English, Hindi, Marathi, Tamil, Telugu, Bengali, and more.",
  },
};

const mix = (pct: number, other: string) =>
  `color-mix(in srgb, var(--bf-accent) ${pct}%, ${other})`;

const STYLES = `
@keyframes bf-ping { 0% { transform: scale(1); opacity: .6 } 75%, 100% { transform: scale(2.4); opacity: 0 } }
@keyframes bf-halo { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.09); opacity: .55 } }
@keyframes bf-float { 0%, 100% { transform: translateY(0) rotate(var(--bf-r, 0deg)) } 50% { transform: translateY(-7px) rotate(calc(var(--bf-r, 0deg) + 5deg)) } }
@keyframes bf-float-soft { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }
@keyframes bf-dash { from { stroke-dashoffset: 116 } to { stroke-dashoffset: 0 } }
@keyframes bf-breathe { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.06); opacity: .8 } }
@keyframes bf-cursor {
  0% { transform: translate(124px, 86px); opacity: 0 }
  10% { opacity: 1 }
  38%, 42% { transform: translate(50px, 9px) scale(1) }
  46% { transform: translate(50px, 9px) scale(.84) }
  52%, 68% { transform: translate(50px, 9px) scale(1); opacity: 1 }
  100% { transform: translate(130px, 78px); opacity: 0 }
}
@keyframes bf-press { 0%, 43% { transform: scale(1) } 47% { transform: scale(.95) } 57%, 100% { transform: scale(1) } }
@keyframes bf-ripple { 0%, 45% { transform: scale(1); opacity: 0 } 47% { opacity: .6 } 72%, 100% { transform: scale(1.32, 1.85); opacity: 0 } }
.bf-root [data-bf-anim] { animation-play-state: paused; }
.bf-root[data-inview="true"] [data-bf-anim] { animation-play-state: running; }
.bf-origin { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .bf-root [data-bf-anim] { animation: none !important; }
  .bf-root [data-bf-enter] { transition: none !important; }
}
`;

export function DefaultLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-[52%] w-[52%]" aria-hidden>
      <g fill={mix(28, "#03130a")}>
        <rect x="3.5" y="13" width="4.4" height="7.5" rx="2.2" />
        <rect x="9.8" y="8.5" width="4.4" height="12" rx="2.2" />
        <rect x="16.1" y="3.5" width="4.4" height="17" rx="2.2" />
      </g>
    </svg>
  );
}

function AccentTile({
  size,
  radius,
  children,
}: {
  size: number;
  radius: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(150deg, ${mix(72, "#fff")}, var(--bf-accent) 55%, ${mix(88, "#000")})`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 6px ${mix(60, "#000")}, 0 10px 24px -8px ${mix(70, "transparent")}`,
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------- 1 · voice & specialty match ------------------------------- */

const APP_GLYPHS: React.ReactNode[] = [
  // Voice waveform
  <svg key="a" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
    <path
      d="M6 12v4M10 8v12M14 5v18M18 9v10M22 11v6"
      stroke="#22854a"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>,
  // Doctor search magnifying glass
  <svg key="b" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
    <circle
      cx="12.5"
      cy="12.5"
      r="6.5"
      fill="none"
      stroke="#16a34a"
      strokeWidth="2.4"
    />
    <path
      d="M17.5 17.5 22 22"
      stroke="#16a34a"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>,
  // Stethoscope / medical pulse
  <svg key="c" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
    <path
      d="M4 15h4.5l2.5-6 3.5 11 2.5-5H24"
      fill="none"
      stroke="#0d9488"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
  // Location pin
  <svg key="d" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
    <path
      d="M14 23s6.5-5.8 6.5-11a6.5 6.5 0 1 0-13 0c0 5.2 6.5 11 6.5 11Z"
      fill="none"
      stroke="#22c55e"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="12" r="2.3" fill="#22c55e" />
  </svg>,
  // AI Sparkle match
  <svg key="e" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
    <path
      d="M14 4.5 16.3 11.7 23.5 14l-7.2 2.3L14 23.5l-2.3-7.2L4.5 14l7.2-2.3Z"
      fill="#10b981"
      fillOpacity=".2"
      stroke="#10b981"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>,
  // Medical cross
  <svg key="f" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
    <path
      d="M14 6v16M6 14h16"
      stroke="#22854a"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>,
];

const TILE = 52;
const STEP = 92;

function ConnectArt({ logo: _logo }: { logo: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-4">
      {/* Soft ambient green glow */}
      <span
        data-bf-anim
        className="absolute h-28 w-56 rounded-full blur-2xl"
        style={{
          background: mix(24, "transparent"),
          animation: "bf-breathe 5s ease-in-out infinite",
        }}
      />

      <div className="relative flex w-full max-w-[280px] flex-col items-center justify-center py-6">
        {/* Top Floating Pills: Voice & Location */}
        <div className="mb-3 flex w-full items-center justify-between px-1">
          <div
            data-bf-anim
            className="inline-flex items-center gap-1.5 rounded-full border border-sage-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest-800 shadow-[0_8px_18px_-6px_rgba(10,46,26,0.18)]"
            style={{
              ["--bf-r" as string]: "-2deg",
              animation: "bf-float 4.4s ease-in-out infinite",
            }}
          >
            <span
              className="flex h-5 w-5 items-center justify-center rounded-full text-white"
              style={{ background: "var(--bf-accent)" }}
            >
              <svg
                viewBox="0 0 20 20"
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <rect x="7.5" y="3" width="5" height="8.5" rx="2.5" />
                <path
                  d="M5 10.5a5 5 0 0 0 10 0M10 15.5v2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            Voice
          </div>

          <div
            data-bf-anim
            className="inline-flex items-center gap-1.5 rounded-full border border-sage-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest-800 shadow-[0_8px_18px_-6px_rgba(10,46,26,0.18)]"
            style={{
              ["--bf-r" as string]: "2deg",
              animation: "bf-float 5.0s ease-in-out -1.5s infinite",
            }}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sage-100 text-forest-700">
              <svg
                viewBox="0 0 20 20"
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path
                  d="M10 17s5-4.3 5-8.2a5 5 0 1 0-10 0C5 12.7 10 17 10 17Z"
                  strokeLinejoin="round"
                />
                <circle
                  cx="10"
                  cy="8.8"
                  r="1.6"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </span>
            Location
          </div>
        </div>

        {/* Center Mini Search Bar */}
        <div className="relative z-10 flex w-full items-center gap-2 rounded-full border border-sage-200 bg-white p-1.5 pl-3 shadow-[0_12px_28px_-10px_rgba(10,46,26,0.18)]">
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4 shrink-0 text-forest-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <circle cx="8.8" cy="8.8" r="5.3" />
            <path d="M13 13l3.8 3.8" strokeLinecap="round" />
          </svg>
          <span className="flex-1 truncate text-[12px] font-medium text-forest-700/70">
            Fever, skin care...
          </span>
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white shadow-sm"
            style={{ background: "var(--bf-accent)" }}
          >
            <svg
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden
            >
              <path
                d="M10 15V5M6 9l4-4 4 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        {/* Bottom Floating Pill: Text */}
        <div className="mt-3 flex w-full justify-center">
          <div
            data-bf-anim
            className="inline-flex items-center gap-1.5 rounded-full border border-sage-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest-800 shadow-[0_8px_18px_-6px_rgba(10,46,26,0.18)]"
            style={{
              ["--bf-r" as string]: "-1deg",
              animation: "bf-float 4.8s ease-in-out -0.9s infinite",
            }}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sage-100 text-forest-700">
              <svg
                viewBox="0 0 20 20"
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path
                  d="M4.5 5.5h11M10 5.5v9.5M7.5 15h5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            Text
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------- 2 · live adherence gauge ----------------------------------- */

const GAUGE = { cx: 130, cy: 132, r: 92, segments: 5 };

function gaugePoint(deg: number, r: number) {
  const a = (deg * Math.PI) / 180;
  return [GAUGE.cx + r * Math.cos(a), GAUGE.cy + r * Math.sin(a)] as const;
}

function useTween(target: number, ms = 1000) {
  const [value, setValue] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / ms, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      current.current = from + (target - from) * eased;
      setValue(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function getAdherenceRating(score: number) {
  if (score >= 0.8) {
    return {
      label: "Excellent",
      badgeClass: "bg-sage-100 text-forest-700 border-sage-200",
    };
  }
  if (score >= 0.6) {
    return {
      label: "Good",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (score >= 0.4) {
    return {
      label: "Fair",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  return {
    label: "Worst",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  };
}

function GaugeArt({ value, liveLabel }: { value: number; liveLabel: string }) {
  const shown = useTween(value);
  const rating = getAdherenceRating(shown);
  const span = 180 / GAUGE.segments;
  const fade = "linear-gradient(to bottom, #000 62%, transparent 98%)";
  const shades = [
    mix(62, "#fff"),
    mix(82, "#fff"),
    "var(--bf-accent)",
    mix(80, "#052e16"),
    mix(62, "#052e16"),
  ];

  return (
    <div className="absolute inset-0">
      <div className="absolute left-5 top-4 flex items-center gap-2 text-[13px] font-medium text-forest-800">
        <span className="relative flex h-2.5 w-2.5">
          <span
            data-bf-anim
            className="absolute inset-0 rounded-full"
            style={{
              background: "var(--bf-accent)",
              animation: "bf-ping 1.8s cubic-bezier(0,0,.2,1) infinite",
            }}
          />
          <span
            className="relative h-2.5 w-2.5 rounded-full"
            style={{ background: "var(--bf-accent)" }}
          />
        </span>
        {liveLabel}
      </div>
      <div className="absolute right-5 top-4 flex items-center gap-1.5">
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors duration-300",
            rating.badgeClass,
          )}
        >
          {rating.label}
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[12px] font-semibold tabular-nums"
          style={{
            color: mix(70, "currentColor"),
            background: mix(14, "transparent"),
          }}
        >
          {Math.round(shown * 100)}%
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 flex justify-center"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        <svg
          viewBox="0 0 260 150"
          className="w-[290px] max-w-[94%] text-forest-900"
          aria-hidden
        >
          {shades.map((color, i) => {
            const a0 = 180 + i * span + 1.2;
            const a1 = 180 + (i + 1) * span - 1.2;
            const [x0, y0] = gaugePoint(a0, GAUGE.r);
            const [x1, y1] = gaugePoint(a1, GAUGE.r);
            const lit = shown * GAUGE.segments > i;
            return (
              <path
                key={i}
                d={`M${x0} ${y0} A${GAUGE.r} ${GAUGE.r} 0 0 1 ${x1} ${y1}`}
                fill="none"
                strokeWidth="30"
                style={{
                  stroke: color,
                  opacity: lit ? 1 : 0.24,
                  transition: "opacity .25s ease",
                }}
              />
            );
          })}

          <path
            d={`M${GAUGE.cx - 70} ${GAUGE.cy} A70 70 0 0 1 ${GAUGE.cx + 70} ${GAUGE.cy} Z`}
            className="fill-sage-50 stroke-sage-200"
            strokeWidth="1"
          />
          {Array.from({ length: 13 }, (_, i) => {
            const [x0, y0] = gaugePoint(180 + i * 15, 62);
            const [x1, y1] = gaugePoint(180 + i * 15, i % 3 === 0 ? 54 : 58);
            return (
              <line
                key={i}
                x1={x0}
                y1={y0}
                x2={x1}
                y2={y1}
                stroke="currentColor"
                strokeOpacity={i % 3 === 0 ? 0.35 : 0.18}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            );
          })}
          <path
            d={`M${GAUGE.cx - 36} ${GAUGE.cy} A36 36 0 0 1 ${GAUGE.cx + 36} ${GAUGE.cy} Z`}
            className="fill-white stroke-sage-200"
            strokeWidth="1"
          />

          <g transform={`translate(${GAUGE.cx} ${GAUGE.cy})`}>
            <g
              style={{
                transform: `rotate(${-90 + shown * 180}deg)`,
                filter: "drop-shadow(0 2px 3px rgba(0,0,0,.28))",
              }}
            >
              <path
                d="M-4.5 0 L-1 -84 Q0 -87 1 -84 L4.5 0 Z"
                fill="currentColor"
                fillOpacity=".88"
              />
            </g>
            <circle
              r="9"
              className="fill-white"
              stroke="currentColor"
              strokeOpacity=".8"
              strokeWidth="3"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ---------------------------------- 3 · one-click booking ---------------------------------- */

function ActionArt({ label }: { label: string }) {
  const loop = "4.4s";
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <span
        data-bf-anim
        className="absolute h-9 w-44 translate-y-7 rounded-[100%] blur-xl"
        style={{
          background: mix(48, "transparent"),
          animation: "bf-breathe 4.4s ease-in-out infinite",
        }}
      />
      <div className="relative">
        <span
          data-bf-anim
          className="absolute inset-0 rounded-full"
          style={{
            border: "2px solid var(--bf-accent)",
            animation: `bf-ripple ${loop} ease-out infinite`,
          }}
        />
        <div
          data-bf-anim
          className="relative inline-flex select-none items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold text-white"
          style={{
            background: `linear-gradient(180deg, ${mix(86, "#fff")}, ${mix(90, "#000")})`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(0,0,0,.12), 0 10px 22px -8px ${mix(85, "transparent")}`,
            textShadow: "0 1px 1px rgba(0,0,0,.18)",
            animation: `bf-press ${loop} ease-in-out infinite`,
          }}
        >
          <svg
            viewBox="0 0 20 20"
            className="h-[18px] w-[18px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden
          >
            <rect x="3.5" y="4" width="13" height="13" rx="2.5" />
            <path d="M7 2.5v3M13 2.5v3M3.5 8.5h13" strokeLinecap="round" />
          </svg>
          {label}
        </div>
        <svg
          data-bf-anim
          viewBox="0 0 24 24"
          className="absolute left-1/2 top-1/2 h-6 w-6"
          style={{
            animation: `bf-cursor ${loop} cubic-bezier(.5,0,.2,1) infinite`,
            filter: "drop-shadow(0 3px 4px rgba(0,0,0,.3))",
            transformOrigin: "2px 2px",
          }}
          aria-hidden
        >
          <path
            d="M4 2.5 19.5 11l-6.800 1.900L10 19.800z"
            className="fill-forest-900 stroke-white"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------ 4 · prescriptions box ------------------------------------ */

const RX_BADGES: Array<{
  x: number;
  y: number;
  size: number;
  color: string;
  glyph: string;
  r: number;
  d: number;
}> = [
  { x: -112, y: -74, size: 34, color: "#16a34a", glyph: "Rx", r: -12, d: 4.6 },
  { x: -68, y: -118, size: 30, color: "#0d9488", glyph: "+", r: 8, d: 5.4 },
  { x: -20, y: -106, size: 38, color: "accent", glyph: "✓", r: -4, d: 5 },
  { x: 30, y: -130, size: 32, color: "#15803d", glyph: "♥", r: 10, d: 4.2 },
  { x: 74, y: -102, size: 34, color: "#059669", glyph: "★", r: -8, d: 5.8 },
  { x: 116, y: -80, size: 30, color: "#1d6b3c", glyph: "Rx", r: 14, d: 4.9 },
];

function AssetsArt({ seen, font }: { seen: boolean; font: string }) {
  const shadeId = React.useId();
  const fade = "linear-gradient(to bottom, #000 70%, transparent 100%)";
  return (
    <div
      className="absolute inset-0"
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    >
      <div
        data-bf-anim
        className="absolute inset-0"
        style={{
          animation: "bf-breathe 6s ease-in-out infinite",
          transformOrigin: "50% 100%",
        }}
      >
        <span
          className="absolute bottom-0 left-1/2 h-[340px] w-[340px] -translate-x-1/2 translate-y-1/2 rounded-full"
          style={{ background: mix(20, "transparent") }}
        />
        <span
          className="absolute bottom-0 left-1/2 h-[265px] w-[265px] -translate-x-1/2 translate-y-1/2 rounded-full"
          style={{ background: mix(26, "transparent") }}
        />
        <span className="absolute bottom-0 left-1/2 h-[190px] w-[190px] -translate-x-1/2 translate-y-1/2 rounded-full bg-white" />
      </div>

      <div className="absolute bottom-0 left-1/2 z-10">
        {RX_BADGES.map((coin, i) => {
          const color =
            coin.color === "accent" ? "var(--bf-accent)" : coin.color;
          return (
            <div
              key={i}
              data-bf-enter
              className="absolute"
              style={{
                left: coin.x - coin.size / 2,
                top: coin.y - coin.size / 2,
                width: coin.size,
                height: coin.size,
                opacity: seen ? 1 : 0,
                transform: seen
                  ? "translate(0, 0) scale(1)"
                  : `translate(${-coin.x * 0.8}px, ${-coin.y - 10}px) scale(.25)`,
                transition: `transform .95s cubic-bezier(.3,1.45,.5,1) ${0.35 + i * 0.09}s, opacity .4s ease ${0.35 + i * 0.09}s`,
              }}
            >
              <div
                data-bf-anim
                className="flex h-full w-full items-center justify-center rounded-full font-bold text-white ring-[3px] ring-white"
                style={{
                  ["--bf-r" as string]: `${coin.r}deg`,
                  fontFamily: font,
                  fontSize: coin.size * 0.42,
                  background: `radial-gradient(circle at 32% 26%, color-mix(in srgb, ${color} 70%, #fff), ${color} 58%, color-mix(in srgb, ${color} 78%, #000))`,
                  boxShadow:
                    "inset 0 0 0 1.5px rgba(255,255,255,.28), 0 8px 16px -6px rgba(0,0,0,.35)",
                  animation: `bf-float ${coin.d}s ease-in-out ${-i * 0.7}s infinite`,
                }}
              >
                {coin.glyph}
              </div>
            </div>
          );
        })}
      </div>

      <svg
        viewBox="0 0 240 132"
        className="absolute bottom-[-18px] left-1/2 z-20 w-[192px] -translate-x-1/2 text-forest-900"
        stroke="currentColor"
        strokeOpacity=".14"
        strokeLinejoin="round"
        aria-hidden
      >
        <defs>
          <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity=".015" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".1" />
          </linearGradient>
        </defs>
        <path d="M52 30h136l10 18H42z" className="fill-white" />
        <path d="M52 30h136l10 18H42z" fill="#000" fillOpacity=".1" />
        <path d="M42 48 16 40l12-20 24 10z" className="fill-white" />
        <path
          d="M42 48 16 40l12-20 24 10z"
          fill="currentColor"
          fillOpacity=".04"
        />
        <path d="M198 48l28-14-14-20-24 16z" className="fill-white" />
        <path
          d="M198 48l28-14-14-20-24 16z"
          fill="currentColor"
          fillOpacity=".03"
        />
        <rect x="42" y="48" width="156" height="86" className="fill-white" />
        <rect x="42" y="48" width="156" height="86" fill={`url(#${shadeId})`} />
      </svg>
    </div>
  );
}

/* ------------------------------------ 5 · care flow ------------------------------------ */

const FLOW: Array<{
  chip?: { x: number; y: number; w: number; color: string };
  d: string;
  dot: [number, number];
}> = [
  {
    chip: { x: 26, y: 50, w: 100, color: "#16a34a" },
    d: "M126 62H150Q160 62 160 72V84Q160 94 170 94H196",
    dot: [126, 62],
  },
  {
    chip: { x: 316, y: 26, w: 108, color: "#0d9488" },
    d: "M316 38H300Q290 38 290 48V78Q290 88 280 88H264",
    dot: [316, 38],
  },
  {
    chip: { x: 352, y: 96, w: 84, color: "#22854a" },
    d: "M352 108H264",
    dot: [352, 108],
  },
  {
    chip: { x: 328, y: 160, w: 86, color: "#15803d" },
    d: "M328 172H300Q290 172 290 162V138Q290 128 280 128H264",
    dot: [328, 172],
  },
  {
    chip: { x: 58, y: 150, w: 66, color: "#059669" },
    d: "M124 162H150Q160 162 160 152V132Q160 122 170 122H196",
    dot: [124, 162],
  },
  {
    chip: { x: 46, y: 8, w: 104, color: "#16a34a" },
    d: "M150 20H220Q230 20 230 30V74",
    dot: [150, 20],
  },
  {
    chip: { x: 4, y: 96, w: 150, color: "#22854a" },
    d: "M154 108H196",
    dot: [154, 108],
  },
];

export function FlowArt({
  labels,
  logo,
  svgClassName = "w-full max-w-[470px] text-forest-900",
}: {
  labels: string[];
  logo: React.ReactNode;
  svgClassName?: string;
}) {
  const tileId = React.useId();
  return (
    <div className="absolute inset-0 flex items-center justify-center px-3">
      <svg viewBox="0 0 460 210" className={svgClassName} aria-hidden>
        <defs>
          <linearGradient id={tileId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: mix(72, "#fff") }} />
            <stop offset=".55" style={{ stopColor: "var(--bf-accent)" }} />
            <stop offset="1" style={{ stopColor: mix(88, "#000") }} />
          </linearGradient>
        </defs>

        {FLOW.map((item, i) => (
          <g key={i}>
            <path
              d={item.d}
              fill="none"
              stroke="currentColor"
              strokeOpacity=".16"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              data-bf-anim
              d={item.d}
              fill="none"
              pathLength={100}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="11 100"
              style={{
                stroke: "var(--bf-accent)",
                animation: `bf-dash ${2.6 + (i % 3) * 0.5}s linear ${-i * 0.55}s infinite`,
              }}
            />
            <circle
              cx={item.dot[0]}
              cy={item.dot[1]}
              r="3"
              className="fill-white"
              stroke="currentColor"
              strokeOpacity=".3"
              strokeWidth="1.5"
            />
          </g>
        ))}

        {FLOW.map((item, i) =>
          item.chip ? (
            <g key={`chip-${i}`}>
              <rect
                x={item.chip.x}
                y={item.chip.y}
                width={item.chip.w}
                height="24"
                rx="12"
                fill="#dcfce7"
                stroke="#bbf7d0"
                strokeWidth="1"
              />
              <text
                x={item.chip.x + item.chip.w / 2}
                y={item.chip.y + 12.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="10"
                fontWeight="500"
                fill="#166534"
              >
                {labels[i] ??
                  (i === 5 ? "2+ Languages" : "Medicine Dose Reminder")}
              </text>
            </g>
          ) : null,
        )}

        <rect
          x="182"
          y="78"
          width="96"
          height="60"
          rx="18"
          fill="#ffffff"
          stroke="#c6ebd6"
          strokeWidth="1.2"
        />
        <foreignObject x="182" y="78" width="96" height="60">
          <div className="flex h-full w-full items-center justify-center px-2">
            {logo}
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}

/* ------------------------------------ 6 · dose & opd notifications ------------------------------------ */

function RemindersArt() {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-5">
      <div className="relative w-full max-w-[350px] rounded-2xl border border-sage-200/90 bg-sage-50/70 p-4 shadow-[0_10px_28px_rgba(10,46,26,0.06)]">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-forest-800">
            <span className="relative flex h-2 w-2">
              <span
                data-bf-anim
                className="absolute inset-0 rounded-full"
                style={{
                  background: "var(--bf-accent)",
                  animation: "bf-ping 1.8s cubic-bezier(0,0,.2,1) infinite",
                }}
              />
              <span
                className="relative h-2 w-2 rounded-full"
                style={{ background: "var(--bf-accent)" }}
              />
            </span>
            Medicine Reminder
          </div>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-forest-700 border border-sage-200/80">
            Today
          </span>
        </div>

        <div className="space-y-2.5">
          <div
            data-bf-anim
            className="flex items-center justify-between gap-2.5 rounded-xl bg-white border border-sage-200/70 px-3 py-2.5 shadow-[0_8px_20px_-8px_rgba(10,46,26,0.14)]"
            style={{
              animation: "bf-float-soft 4.4s ease-in-out infinite",
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-white font-bold text-[11px] shrink-0"
                style={{ background: "var(--bf-accent)" }}
              >
                Rx
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-forest-900 truncate">
                  Ashwagandha 500mg
                </div>
                <div className="text-[10.5px] text-forest-600/80">
                  9:00 AM · Morning
                </div>
              </div>
            </div>
            <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[10.5px] font-semibold text-forest-700 shrink-0">
              ✓ Taken
            </span>
          </div>

          <div
            data-bf-anim
            className="flex items-center justify-between gap-2.5 rounded-xl bg-white border border-sage-200/70 px-3 py-2.5 shadow-[0_8px_20px_-8px_rgba(10,46,26,0.14)]"
            style={{
              animation: "bf-float-soft 5.0s ease-in-out -1.8s infinite",
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-100 text-forest-700 font-bold text-[11px] shrink-0">
                Rx
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-forest-900 truncate">
                  Triphala Churna
                </div>
                <div className="text-[10.5px] text-forest-600/80">
                  9:00 PM · Bedtime
                </div>
              </div>
            </div>
            <span className="rounded-full bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700 shrink-0">
              Due
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------ 7 · 14+ languages ------------------------------------ */

function MultilingualArt() {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-5">
      <div className="relative flex flex-col items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-sage-200 bg-white px-3.5 py-2 shadow-sm text-center">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-forest-500">
              English
            </div>
            <div className="text-xs font-bold text-forest-900 mt-0.5">Care</div>
          </div>

          <div
            data-bf-anim
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-white font-bold text-xs shadow-md"
            style={{
              background: `linear-gradient(145deg, ${mix(78, "#fff")}, var(--bf-accent))`,
              animation: "bf-breathe 3.2s ease-in-out infinite",
            }}
          >
            14+
          </div>

          <div className="rounded-2xl border border-sage-200 bg-sage-50 px-3.5 py-2 shadow-sm text-center">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-forest-500">
              हिन्दी
            </div>
            <div className="text-xs font-bold text-forest-900 mt-0.5">
              देखभाल
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {["বাংলা", "मराठी", "தமிழ்", "తెలుగు", "ગુજરાતી", "+8 more"].map(
            (lang) => (
              <span
                key={lang}
                className="rounded-full border border-sage-200/80 bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-forest-700"
              >
                {lang}
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------- component -------------------------------------- */

const GAUGE_SEQUENCE = [0.72, 0.92, 0.28, 0.52];

export function BentoFeatures({
  heading = (
    <>
      Everything you need for
      <br />
      connected patient care
    </>
  ),
  description,
  features,
  accent = "#22854a",
  logo,
  liveLabel = "Adherence rate",
  actionLabel = "Book Appointment",
  flowLabels = [
    "Video OPD",
    "Clinic Visit",
    "Adherence",
    "Voice AI",
    "Rx Notes",
  ],
  fontFamily = "var(--font-body)",
  excludeFeatures = [],
  className,
  style,
  ...props
}: BentoFeaturesProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [inView, setInView] = React.useState(false);
  const [seen, setSeen] = React.useState(false);
  const [gauge, setGauge] = React.useState(0.72);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!inView) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const first = window.setTimeout(() => setGauge(GAUGE_SEQUENCE[0]), 350);
    if (still) return () => window.clearTimeout(first);
    const id = window.setInterval(() => {
      i = (i + 1) % GAUGE_SEQUENCE.length;
      setGauge(GAUGE_SEQUENCE[i]);
    }, 2700);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [inView]);

  const copy = { ...DEFAULT_COPY, ...features };
  const mark = logo ?? <DefaultLogo />;

  const enter = (
    index: number,
  ): React.HTMLAttributes<HTMLElement> & { "data-bf-enter": true } => ({
    "data-bf-enter": true,
    style: {
      opacity: seen ? 1 : 0,
      transform: seen ? "none" : "translateY(18px)",
      filter: seen ? "none" : "blur(6px)",
      transition: `opacity .7s ease ${index * 0.08}s, transform .8s cubic-bezier(.2,.7,.2,1) ${index * 0.08}s, filter .7s ease ${index * 0.08}s`,
    },
  });

  const cards: Array<{
    key: BentoFeatureKey;
    wide: boolean;
    art: React.ReactNode;
  }> = [
    { key: "connect", wide: false, art: <ConnectArt logo={mark} /> },
    {
      key: "performance",
      wide: false,
      art: <GaugeArt value={gauge} liveLabel={liveLabel} />,
    },
    { key: "action", wide: false, art: <ActionArt label={actionLabel} /> },
    {
      key: "assets",
      wide: true,
      art: <AssetsArt seen={seen} font={fontFamily} />,
    },
    {
      key: "flow",
      wide: true,
      art: <FlowArt labels={flowLabels} logo={mark} />,
    },
    { key: "reminders", wide: true, art: <RemindersArt /> },
    { key: "multilingual", wide: true, art: <MultilingualArt /> },
  ];

  const visibleCards = cards.filter((c) => !excludeFeatures.includes(c.key));
  const evenThreeColGrid = visibleCards.length === 6;

  return (
    <section
      ref={ref}
      data-inview={inView}
      className={cn(
        "bf-root relative w-full bg-[#f2faf5] py-12 sm:py-16 text-forest-900",
        className,
      )}
      style={{ ["--bf-accent" as string]: accent, ...style }}
      {...props}
    >
      <style>{STYLES}</style>
      <div className="mx-auto max-w-[1360px] px-6 md:px-12">
        <div className="mb-4 flex justify-center">
          <span className="pill-badge bg-sage-100 text-forest-700 border-sage-200 text-xs font-bold tracking-wider">
            Features
          </span>
        </div>
        <h2
          {...enter(0)}
          className="mx-auto max-w-2xl text-balance text-center text-[2.4rem] font-bold leading-[1.12] tracking-[-0.02em] text-forest-900 sm:text-[3.35rem] lg:text-[3.5rem]"
          style={{ ...enter(0).style, fontFamily }}
        >
          {heading}
        </h2>
        {description ? (
          <p
            {...enter(0)}
            className="mx-auto mt-4 max-w-2xl text-center text-base sm:text-lg leading-relaxed text-forest-700/80"
          >
            {description}
          </p>
        ) : null}

        <div className="mt-9 grid grid-cols-1 gap-4 sm:mt-12 md:grid-cols-6 md:gap-6">
          {visibleCards.map((card, i) => (
            <InteractiveBentoCard
              key={card.key}
              card={card}
              copy={copy[card.key]}
              enterProps={enter(i + 1)}
              evenThreeColGrid={evenThreeColGrid}
              fontFamily={fontFamily}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function InteractiveBentoCard({
  card,
  copy,
  enterProps,
  evenThreeColGrid,
  fontFamily,
}: {
  card: { key: BentoFeatureKey; wide: boolean; art: React.ReactNode };
  copy: BentoFeatureCopy;
  enterProps: React.HTMLAttributes<HTMLElement> & {
    "data-bf-enter": boolean;
  };
  evenThreeColGrid: boolean;
  fontFamily: string;
}) {
  const [spot, setSpot] = React.useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <article
      {...enterProps}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className={cn(
        "group relative flex cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border border-sage-200/80 bg-white text-forest-900",
        "transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-forest-500/45",
        "shadow-[0_1px_2px_rgba(10,46,26,.04),0_12px_28px_-18px_rgba(10,46,26,.14)] hover:shadow-[0_4px_12px_rgba(10,46,26,.06),0_26px_48px_-18px_rgba(16,185,129,.26)]",
        !evenThreeColGrid && card.wide ? "md:col-span-3" : "md:col-span-2",
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/[0.4]"
        style={{
          background:
            "linear-gradient(180deg, rgba(242,250,245,.45), transparent 34%)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, rgba(16,185,129,0.12), transparent 70%)`,
        }}
      />
      <div
        className={cn(
          "relative w-full overflow-hidden transition-transform duration-500 ease-out group-hover:scale-[1.03]",
          card.wide ? "h-[250px]" : "h-[236px]",
        )}
      >
        {card.art}
      </div>
      <div className="relative px-7 pb-7 pt-2">
        <h3
          className="text-[17px] font-semibold leading-snug tracking-[-0.01em] text-forest-900 transition-colors duration-200 group-hover:text-forest-600"
          style={{ fontFamily }}
        >
          {copy.title}
        </h3>
        <p className="mt-1.5 text-pretty text-[17px] leading-relaxed text-forest-700/80">
          {copy.description}
        </p>
      </div>
    </article>
  );
}

export default BentoFeatures;
