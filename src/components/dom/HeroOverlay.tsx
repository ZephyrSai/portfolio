"use client";

import { motion, type Variants } from "motion/react";
import { useRef } from "react";
import { PROFILE } from "@/lib/data";
import { GATES } from "@/lib/journey";
import { useScrollRaf } from "@/lib/scroll";

function smoothstep(p: number, a: number, b: number): number {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const container: Variants = {
  hidden: {},
  show: {
    transition: { delayChildren: 1.2, staggerChildren: 0.14 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  },
};

/** Thin vertical telemetry tick line. */
function VLine({ h = 56 }: { h?: number }) {
  return (
    <span
      aria-hidden
      className="block w-px"
      style={{
        height: h,
        background:
          "linear-gradient(180deg, transparent, rgba(154,220,255,0.6) 20%, rgba(154,220,255,0.6) 80%, transparent)",
      }}
    />
  );
}

function TelemetrySquare() {
  return (
    <span aria-hidden className="block h-1.5 w-1.5 border border-hud/70" />
  );
}

export default function HeroOverlay() {
  const rootRef = useRef<HTMLDivElement>(null);

  useScrollRaf((p) => {
    const el = rootRef.current;
    if (!el) return;
    const t = smoothstep(p, GATES.heroOverlayFade[0], GATES.heroOverlayFade[1]);
    el.style.opacity = String(1 - t);
    el.style.transform = `translateY(${-40 * t}px)`;
    el.style.visibility = t >= 0.999 ? "hidden" : "visible";
  });

  return (
    <div ref={rootRef} className="pointer-events-none fixed inset-0 z-10 will-change-transform">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative h-full w-full"
      >
        {/* Identity — centered band between the nav and the planets */}
        <div className="absolute inset-x-4 top-[16%] flex flex-col items-center gap-4 text-center sm:inset-x-8 sm:gap-6 lg:top-[10%]">
          {/* Status chip flanked by HUD lines */}
          <motion.div variants={item} className="flex w-full items-center justify-center gap-3 sm:gap-4">
            <span aria-hidden className="hud-line hidden w-14 sm:block sm:w-28" />
            <span className="glass flex items-center gap-2 rounded-full px-3.5 py-1.5 sm:gap-2.5 sm:px-5 sm:py-2">
              <span
                aria-hidden
                className="h-1.5 w-1.5 shrink-0 animate-blink rounded-full bg-cyan shadow-[0_0_10px_rgba(76,201,240,0.9)]"
              />
              {/* wraps on phones rather than forcing a horizontal overflow */}
              <span className="font-mono text-[8.5px] uppercase leading-tight tracking-[0.18em] text-hud sm:whitespace-nowrap sm:text-[10px] sm:tracking-[0.28em] lg:text-[11px]">
                {PROFILE.status}
              </span>
            </span>
            <span aria-hidden className="hud-line hidden w-14 sm:block sm:w-28" />
          </motion.div>

          {/* Name — gradient fill over a soft glow layer. Fluid size so the
              full name always fits the viewport without wrapping awkwardly. */}
          <motion.h1
            variants={item}
            className="relative font-display font-bold uppercase leading-none tracking-[0.02em] sm:tracking-[0.05em]"
            style={{ fontSize: "clamp(2rem, 10.5vw, 4.5rem)" }}
          >
            <span
              aria-hidden
              className="absolute inset-0 select-none bg-gradient-to-b from-white to-[#7df9ff] bg-clip-text text-transparent opacity-50 blur-[16px]"
            >
              {PROFILE.name}
            </span>
            <span className="relative bg-gradient-to-b from-white from-40% via-[#e8f4ff] to-[#8fd8f8] bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(76,201,240,0.35)]">
              {PROFILE.name}
            </span>
          </motion.h1>

          {/* Flourish */}
          <motion.div variants={item} className="flex items-center gap-3 opacity-80">
            <span
              aria-hidden
              className="h-px w-20"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(154,220,255,0.7))",
              }}
            />
            <span
              aria-hidden
              className="h-1.5 w-1.5 rotate-45 border border-cyan/80 bg-cyan/20 shadow-[0_0_8px_rgba(76,201,240,0.6)]"
            />
            <span
              aria-hidden
              className="h-px w-20"
              style={{
                background:
                  "linear-gradient(90deg, rgba(154,220,255,0.7), transparent)",
              }}
            />
          </motion.div>
        </div>

        {/* Right telemetry column */}
        <motion.div
          variants={item}
          className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-4 opacity-40 lg:flex lg:right-10"
        >
          <TelemetrySquare />
          <VLine h={40} />
          <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-hud [writing-mode:vertical-rl]">
            ALT +000.4
          </p>
          <VLine h={64} />
          <TelemetrySquare />
          <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-hud [writing-mode:vertical-rl]">
            THR 000%
          </p>
          <VLine h={40} />
          <TelemetrySquare />
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          variants={item}
          className="absolute bottom-[max(2rem,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 items-center gap-3 sm:gap-6 lg:bottom-10"
        >
          <span className="hud-line hidden w-40 sm:block" />
          <span className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.2em] text-hud/80 sm:text-[10px] sm:tracking-hud">
            Scroll To
          </span>
          <span className="flex h-11 w-7 shrink-0 items-start justify-center rounded-full border border-hud/50 pt-2 shadow-[0_0_16px_rgba(76,201,240,0.15)]">
            <span className="h-2 w-1 animate-scroll-dot rounded-full bg-cyan-bright shadow-[0_0_8px_rgba(125,249,255,0.9)]" />
          </span>
          <span className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.2em] text-hud/80 sm:text-[10px] sm:tracking-hud">
            Explore
          </span>
          <span className="hud-line hidden w-40 sm:block" />
        </motion.div>
      </motion.div>
    </div>
  );
}
