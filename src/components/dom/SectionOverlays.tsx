"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ARCHIVE_URL,
  EXPERIENCE,
  PATENTS,
  PROFILE,
  PROJECTS,
  SOCIAL_LINKS,
} from "@/lib/data";
import { sectionEnvelope } from "@/lib/journey";
import { useCoarsePointer } from "@/lib/media";
import { useScrollRaf } from "@/lib/scroll";
import { useUIStore } from "@/lib/store";
import { SOCIAL_ICONS, SOCIAL_LABELS } from "./socialIcons";

/* ------------------------------------------------------------------ */
/* Scroll envelope helpers                                             */
/* ------------------------------------------------------------------ */

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * Fade envelopes, derived from each section's hold window rather than written
 * by hand — so re-pacing the journey in `journey.ts` can never leave a panel
 * fading at the wrong moment. Precomputed once; these run every frame.
 */
const ENV = {
  about: sectionEnvelope("about"),
  experience: sectionEnvelope("experience"),
  skills: sectionEnvelope("skills"),
  patents: sectionEnvelope("patents"),
  projects: sectionEnvelope("projects"),
  contact: sectionEnvelope("contact"),
} as const;

/** alpha ramps in over [a0,a1] and back out over [b0,b1]. */
function envelope(p: number, e: readonly [number, number, number, number]) {
  return smoothstep(e[0], e[1], p) * (1 - smoothstep(e[2], e[3], p));
}

function applyPanel(
  el: HTMLDivElement | null,
  last: { current: number },
  alpha: number,
  transform: (a: number) => string
) {
  if (!el) return;
  if (Math.abs(alpha - last.current) < 0.0008) return;
  last.current = alpha;
  el.style.opacity = alpha.toFixed(4);
  el.style.transform = transform(alpha);
  el.style.visibility = alpha < 0.02 ? "hidden" : "visible";
}

const HIDDEN: CSSProperties = {
  opacity: 0,
  visibility: "hidden",
  willChange: "opacity, transform",
};

const PANEL_BG_END = "rgba(6,8,20,0.94)";
const GOLD_BG_END = "rgba(8,7,12,0.95)";

const PANEL_STYLE: CSSProperties = {
  background: `linear-gradient(150deg, rgba(14,20,42,0.94), ${PANEL_BG_END})`,
  boxShadow:
    "0 0 40px rgba(5,8,20,0.7), 0 0 24px rgba(76,201,240,0.1), inset 0 1px 0 rgba(255,255,255,0.08)",
  backdropFilter: "blur(18px)",
};

/** The patents panel runs warm to match the gold monoliths outside it. */
const GOLD_PANEL_STYLE: CSSProperties = {
  background: `linear-gradient(150deg, rgba(30,23,13,0.94), ${GOLD_BG_END})`,
  boxShadow:
    "0 0 40px rgba(5,8,20,0.7), 0 0 26px rgba(212,168,87,0.14), inset 0 1px 0 rgba(255,255,255,0.07)",
  backdropFilter: "blur(18px)",
};

/* ------------------------------------------------------------------ */
/* Panel shell                                                         */
/* ------------------------------------------------------------------ */

/**
 * Below `lg` a panel is a bottom sheet: full width, pinned to the bottom edge,
 * height-capped so the scene stays visible above it. From `lg` up it returns
 * to the original floating side panel. The scroll-driven opacity/transform is
 * written imperatively onto the inner element by `applyPanel`.
 */
function PanelShell({
  side,
  panelRef,
  style,
  border,
  widthClass,
  children,
}: {
  side: "left" | "right";
  panelRef: RefObject<HTMLDivElement | null>;
  style: CSSProperties;
  border: string;
  widthClass: string;
  children: ReactNode;
}) {
  return (
    // The desktop box starts *below* the navbar (top-20) rather than at the
    // viewport top. Centring inside the full height pushed the top of a tall
    // panel underneath the nav, clipping the heading clean off.
    <div
      className={`absolute inset-x-0 bottom-0 top-[96px] flex items-end justify-center lg:bottom-0 lg:top-20 lg:items-center lg:py-6 ${
        side === "left"
          ? "lg:left-0 lg:right-auto lg:justify-start"
          : "lg:left-auto lg:right-0 lg:justify-end"
      }`}
    >
      <div
        ref={panelRef}
        style={{ ...HIDDEN, ...style }}
        // flex column + max-h so the panel can never exceed its box; the
        // scrollable region inside absorbs whatever space is left over.
        className={`hud-corners pointer-events-auto flex max-h-full w-full max-w-[620px] flex-col rounded-t-2xl border px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:max-w-[calc(100vw-4rem)] lg:rounded-2xl lg:p-8 lg:pb-8 ${border} ${widthClass} ${
          side === "left" ? "lg:ml-8 xl:ml-16" : "lg:mr-8 xl:mr-24"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scrollable list with an "there's more" affordance                   */
/* ------------------------------------------------------------------ */

/**
 * A capped-height scroll region that says so. Without the fade and the hint,
 * the Work and Patents lists silently truncate — you cannot tell that four
 * more bullets exist below the fold.
 *
 * `data-lenis-prevent` is essential: with `syncTouch` enabled, Lenis would
 * otherwise swallow touch drags here and fly the rocket instead of scrolling
 * the list.
 */
function ScrollList({
  children,
  fade,
  accent,
  className = "",
  listKey,
}: {
  children: ReactNode;
  fade: string;
  accent: string;
  className?: string;
  listKey?: string | number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 12);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = 0;
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [check, listKey]);

  return (
    // `min-h-0 flex-1` lets this region shrink inside the panel's flex column
    // instead of forcing the panel taller than its box.
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={ref}
        onScroll={check}
        onWheel={(e) => e.stopPropagation()}
        data-lenis-prevent
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: `${accent} transparent`,
          WebkitOverflowScrolling: "touch",
        }}
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain pr-2 ${className}`}
      >
        {children}
      </div>

      {/* fade-out + hint, both keyed to "is there more below" */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 transition-opacity duration-300"
        style={{
          opacity: more ? 1 : 0,
          background: `linear-gradient(to top, ${fade} 15%, transparent)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center transition-opacity duration-300"
        style={{ opacity: more ? 1 : 0 }}
      >
        <span
          className="animate-blink font-mono text-[9px] tracking-[0.2em]"
          style={{ color: accent }}
        >
          ▾ SCROLL FOR MORE
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small shared bits                                                   */
/* ------------------------------------------------------------------ */

function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[10px] uppercase tracking-hud text-hud lg:text-xs">
      {children}
    </p>
  );
}

const CONTACT_COPY =
  "I'm open to solutions-architecture and IoT/AI leadership work — smart city, industrial IoT, digital twins, ESG platforms. If you have a system that needs connecting, instrumenting or proving out, my inbox is the fastest route.";

/* ------------------------------------------------------------------ */

export default function SectionOverlays() {
  const coarse = useCoarsePointer();
  const tapWord = coarse ? "TAP" : "CLICK";

  const aboutRef = useRef<HTMLDivElement>(null);
  const experienceRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const patentsRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const lastAbout = useRef(-1);
  const lastExperience = useRef(-1);
  const lastSkills = useRef(-1);
  const lastPatents = useRef(-1);
  const lastProjects = useRef(-1);
  const lastContact = useRef(-1);

  useScrollRaf((p) => {
    // Each panel is fully opaque for the whole of its section's hold — fading
    // in during the approach and out during the departure.
    applyPanel(
      aboutRef.current,
      lastAbout,
      envelope(p, ENV.about),
      (a) => `translateY(${(24 * (1 - a)).toFixed(2)}px)`
    );
    applyPanel(
      experienceRef.current,
      lastExperience,
      envelope(p, ENV.experience),
      (a) => `translateY(${(24 * (1 - a)).toFixed(2)}px)`
    );
    applyPanel(
      skillsRef.current,
      lastSkills,
      envelope(p, ENV.skills),
      (a) => `translateY(${(-18 * (1 - a)).toFixed(2)}px)`
    );
    applyPanel(
      patentsRef.current,
      lastPatents,
      envelope(p, ENV.patents),
      (a) => `translateY(${(24 * (1 - a)).toFixed(2)}px)`
    );
    applyPanel(
      projectsRef.current,
      lastProjects,
      envelope(p, ENV.projects),
      (a) => `translateY(${(-16 * (1 - a)).toFixed(2)}px)`
    );
    applyPanel(
      contactRef.current,
      lastContact,
      envelope(p, ENV.contact),
      (a) => `translateY(${(24 * (1 - a)).toFixed(2)}px)`
    );
  });

  /* ---------------- experience tabs ---------------- */
  const [activeJob, setActiveJob] = useState(0);
  const job = EXPERIENCE[activeJob];

  /* ---------------- projects hover chip ---------------- */
  const hoveredId = useUIStore((s) => s.hoveredProject);
  const hovered = hoveredId
    ? (PROJECTS.find((pr) => pr.id === hoveredId) ?? null)
    : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      {/* ============ 01 // ABOUT ============ */}
      <PanelShell
        side="left"
        panelRef={aboutRef}
        style={PANEL_STYLE}
        border="border-hud/25"
        widthClass="lg:w-[470px]"
      >
        <Kicker>01 // About</Kicker>
        <h2 className="mt-2 font-display text-[28px] font-bold leading-[1.06] text-star sm:text-[34px] lg:mt-3 lg:text-[40px]">
          Where hardware meets <span className="text-cyan">the cloud</span>
        </h2>
        <ScrollList
          fade={PANEL_BG_END}
          accent="rgba(76,201,240,0.55)"
          className="max-h-[26vh] lg:max-h-[46vh]"
        >
          <p className="mt-4 text-[14px] leading-relaxed text-white/85 lg:mt-5 lg:text-[15px]">
            {PROFILE.about.lead}
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-white/75 lg:mt-4 lg:text-sm">
            {PROFILE.about.p2}
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-white/75 lg:mt-4 lg:text-sm">
            {PROFILE.about.p3}
          </p>
          <div className="hud-line mt-5 lg:mt-6" />
          <ul className="mt-4 space-y-2 lg:mt-5">
            {PROFILE.about.credentials.map((cred) => (
              <li
                key={cred}
                className="font-mono text-[10px] uppercase tracking-wide text-star/85 lg:text-xs"
              >
                <span className="text-cyan">▹</span> {cred}
              </li>
            ))}
          </ul>
        </ScrollList>
      </PanelShell>

      {/* ============ 02 // EXPERIENCE ============ */}
      <PanelShell
        side="right"
        panelRef={experienceRef}
        style={PANEL_STYLE}
        border="border-hud/25"
        widthClass="lg:w-[560px]"
      >
        <Kicker>02 // Where I&apos;ve worked</Kicker>

        <div className="mt-3 flex flex-wrap gap-2 lg:mt-4 lg:gap-2.5">
          {EXPERIENCE.map((j, i) => (
            <button
              key={j.company}
              type="button"
              data-cursor="hover"
              onClick={() => setActiveJob(i)}
              aria-pressed={i === activeJob}
              className={`min-h-[36px] rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors lg:min-h-[40px] lg:px-4 lg:py-2 lg:text-[11px] lg:tracking-[0.12em] ${
                i === activeJob
                  ? "border-cyan bg-cyan/15 text-cyan-bright shadow-[0_0_14px_rgba(76,201,240,0.25)]"
                  : "border-white/20 text-star/70 hover:border-white/40 hover:text-star"
              }`}
            >
              {j.tab}
            </button>
          ))}
        </div>

        <h3 className="mt-4 font-display text-[18px] font-bold leading-snug text-white lg:mt-5 lg:text-[22px]">
          {job.title} <span className="text-cyan">@ {job.company}</span>
        </h3>
        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-hud/90 lg:mt-2 lg:text-[11px] lg:tracking-[0.18em]">
          {job.range} · {job.location}
        </p>
        <p className="mt-2.5 text-[14px] leading-relaxed text-white/85 lg:mt-3 lg:text-[15px]">
          {job.blurb}
        </p>

        <div className="hud-line mt-3 lg:mt-4" />

        <ScrollList
          listKey={activeJob}
          fade={PANEL_BG_END}
          accent="rgba(76,201,240,0.55)"
          className="mt-3 max-h-[19vh] lg:mt-4 lg:max-h-[300px]"
        >
          <ul className="space-y-2.5 pb-5 lg:space-y-3">
            {job.points.map((point) => (
              <li
                key={point}
                className="flex gap-2.5 text-[13px] leading-relaxed text-white/80 lg:gap-3 lg:text-sm"
              >
                <span className="mt-0.5 shrink-0 text-cyan">▹</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </ScrollList>
      </PanelShell>

      {/* ============ SKILLS ============ */}
      {/* Sits below the navbar, the mobile section rail AND the scroll cue on
          small screens; back to its normal place from lg up. */}
      <div className="absolute inset-x-0 top-[152px] flex justify-center lg:top-28">
        <div ref={skillsRef} style={HIDDEN} className="px-6 text-center">
          <Kicker>{"// Systems check"}</Kicker>
          <h2
            className="mt-2 font-display text-[22px] font-bold text-star lg:text-[28px]"
            style={{
              textShadow:
                "0 0 24px rgba(76,201,240,0.45), 0 0 64px rgba(124,58,237,0.35)",
            }}
          >
            Skill modules online
          </h2>
          <p className="mt-2 font-mono text-[10px] tracking-[0.22em] text-white/40 lg:text-xs lg:tracking-[0.3em]">
            FLY THROUGH THE CALIBRATION CORRIDOR
          </p>
        </div>
      </div>

      {/* ============ 03 // PATENTS ============ */}
      <PanelShell
        side="left"
        panelRef={patentsRef}
        style={GOLD_PANEL_STYLE}
        border="border-[#d4a857]/30"
        widthClass="lg:w-[500px]"
      >
        <p className="font-mono text-[10px] uppercase tracking-hud text-[#d4a857] lg:text-xs">
          03 // Granted ideas
        </p>
        <h2 className="mt-2 font-display text-[26px] font-bold leading-[1.06] text-[#fdf6e8] sm:text-[32px] lg:mt-3 lg:text-[38px]">
          Four patents, one <span className="text-[#f0c674]">forecourt</span>
        </h2>
        <p className="mt-3 text-[13px] leading-relaxed text-white/80 lg:mt-4 lg:text-[15px]">
          All four came out of Cloud FCC at DigitalPetro — the system that takes
          the forecourt controller out of a fuel station and replaces it with a
          LoRa mesh of IoT units that reconcile every dispense against the cloud.
        </p>

        <div
          className="mt-4 h-px w-full lg:mt-5"
          style={{
            background:
              "linear-gradient(90deg, rgba(212,168,87,0.6), transparent)",
          }}
        />

        <ScrollList
          fade={GOLD_BG_END}
          accent="rgba(212,168,87,0.6)"
          className="mt-3 max-h-[24vh] lg:mt-4 lg:max-h-[290px]"
        >
          <ul className="space-y-3.5 pb-5 lg:space-y-4">
            {PATENTS.map((patent) => (
              <li key={patent.id} className="flex gap-3 lg:gap-3.5">
                <span className="mt-0.5 w-5 shrink-0 font-display text-base font-bold text-[#f0c674] lg:w-6 lg:text-lg">
                  {patent.mark}
                </span>
                <div>
                  <p className="font-display text-[14px] font-semibold leading-snug text-[#fdf6e8] lg:text-[15px]">
                    {patent.title}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.13em] text-[#d4a857]/80 lg:text-[10px] lg:tracking-[0.16em]">
                    {patent.role} · {patent.assignee} · {patent.status}
                    {patent.number ? ` · ${patent.number}` : ""}
                  </p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-white/65 lg:text-[13px]">
                    {patent.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </ScrollList>
      </PanelShell>

      {/* ============ 04 // PROJECTS ============ */}
      <div className="absolute left-4 right-4 top-[152px] lg:left-16 lg:right-auto lg:top-28">
        <div ref={projectsRef} style={HIDDEN}>
          <Kicker>04 // Some things I&apos;ve built</Kicker>
          <h2
            className="mt-2 font-display text-[24px] font-bold text-star lg:text-[34px]"
            style={{ textShadow: "0 0 28px rgba(124,58,237,0.4)" }}
          >
            Projects in orbit
          </h2>
          <p className="mt-2 max-w-[300px] text-[12px] leading-relaxed text-white/55 lg:text-[13px]">
            Three lanes: delivered systems closest in, open labs in the middle,
            experiments furthest out.
          </p>
          <p className="mt-2.5 animate-blink font-mono text-[10px] tracking-[0.18em] text-hud lg:mt-3 lg:text-xs lg:tracking-[0.2em]">
            ▸ {tapWord} A CARD TO INSPECT
          </p>
          <a
            href={ARCHIVE_URL}
            target="_blank"
            rel="noreferrer"
            data-cursor="hover"
            className="pointer-events-auto mt-2.5 inline-block font-mono text-[11px] text-star/60 underline-offset-4 transition-colors hover:text-cyan hover:underline lg:mt-3 lg:text-xs"
          >
            Explore the archive ↗
          </a>
        </div>
      </div>

      {/* target-locked hint chip — desktop only; on touch the tap opens the
          modal directly, so a hover readout would never fire. */}
      <div className="absolute bottom-20 right-4 hidden lg:bottom-8 lg:right-8 lg:block">
        <AnimatePresence mode="wait">
          {hovered && (
            <motion.div
              key={hovered.id}
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="glass flex items-center gap-2.5 rounded-full px-4 py-2"
            >
              <span className="block h-1.5 w-1.5 rotate-45 animate-blink bg-cyan shadow-[0_0_8px_rgba(76,201,240,0.9)]" />
              <span className="font-mono text-[10px] tracking-[0.22em] text-hud">
                TARGET LOCKED // {hovered.title.toUpperCase()}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ============ 05 // CONTACT ============ */}
      <PanelShell
        side="right"
        panelRef={contactRef}
        style={PANEL_STYLE}
        border="border-hud/25"
        widthClass="lg:w-[460px]"
      >
        <Kicker>05 // What&apos;s next</Kicker>
        <h2 className="mt-2 font-display text-[26px] font-bold leading-[1.08] text-star sm:text-[30px] lg:text-[34px]">
          Let&apos;s connect something <span className="text-cyan">real</span>.
        </h2>
        <p className="mt-3 text-[13px] leading-relaxed text-white/80 lg:mt-4 lg:text-[15px]">
          {CONTACT_COPY}
        </p>

        {/* No backend, no forms — straight to the inbox */}
        <a
          href={`mailto:${PROFILE.email}`}
          data-cursor="hover"
          className="mt-5 block w-full break-all rounded-full bg-gradient-to-r from-cyan to-nebula px-4 py-3 text-center font-display text-[14px] font-semibold tracking-wide text-space transition hover:brightness-110 active:scale-[0.98] lg:mt-7 lg:py-3.5 lg:text-base"
        >
          {PROFILE.email} →
        </a>
        <p className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 lg:mt-3 lg:text-[10px] lg:tracking-[0.22em]">
          Opens your mail app · based in {PROFILE.location}
        </p>

        <div className="hud-line mt-5 lg:mt-6" />

        <div className="mt-4 flex items-center justify-between lg:mt-5">
          <div className="flex items-center gap-4">
            {SOCIAL_LINKS.map(({ key, href }) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={SOCIAL_LABELS[key]}
                data-cursor="hover"
                className="p-1 text-white/50 transition-colors hover:text-cyan"
              >
                {SOCIAL_ICONS[key]}
              </a>
            ))}
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35 lg:text-[10px] lg:tracking-[0.2em]">
            {SOCIAL_LINKS.map((s) => SOCIAL_LABELS[s.key]).join(" · ")}
          </span>
        </div>

        <p className="mt-4 font-mono text-[9px] tracking-[0.12em] text-white/25 lg:mt-5 lg:text-[10px] lg:tracking-[0.14em]">
          © 2026 {PROFILE.name.toUpperCase()} — BUILT WITH NEXT.JS + R3F
        </p>
      </PanelShell>
    </div>
  );
}
