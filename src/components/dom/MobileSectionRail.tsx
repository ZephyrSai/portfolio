"use client";

import { useRef } from "react";
import { SECTIONS, sectionAt } from "@/lib/journey";
import { scrollToSection, useCurrentSection, useScrollRaf } from "@/lib/scroll";

/**
 * The small-screen replacement for the desktop HUD rail and nav links, both
 * of which are `lg:`-only. Without it a phone visitor has no section jumps, no
 * progress readout and no sense of how long the voyage is.
 *
 * Sits directly under the navbar — the bottom edge belongs to the panel
 * sheets. Deliberately thin: one progress track, one tick per landmark, and
 * the current section's name.
 */
export default function MobileSectionRail() {
  const current = useCurrentSection();
  const fillRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const cache = useRef({ fill: "", label: "" });

  useScrollRaf((p) => {
    const c = cache.current;

    const fill = p.toFixed(4);
    if (fill !== c.fill && fillRef.current) {
      c.fill = fill;
      fillRef.current.style.transform = `scaleX(${fill})`;
    }

    const label = SECTIONS.find((s) => s.id === sectionAt(p))?.label ?? "";
    if (label !== c.label && labelRef.current) {
      c.label = label;
      labelRef.current.textContent = label.toUpperCase();
    }
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[60px] z-40 px-4 lg:hidden">
      <div className="glass flex items-center gap-3 rounded-full py-2 pl-3.5 pr-3">
        <span
          ref={labelRef}
          className="w-[58px] shrink-0 font-mono text-[9px] tracking-[0.16em] text-cyan-bright"
        >
          HOME
        </span>

        {/* progress track with a tappable tick per landmark */}
        <div className="relative h-px flex-1 bg-white/20">
          <div
            ref={fillRef}
            className="absolute inset-0 origin-left bg-gradient-to-r from-nebula via-cyan to-cyan-bright"
            style={{ transform: "scaleX(0)" }}
          />
          {SECTIONS.map((s) => {
            const active = current === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to ${s.label}`}
                onClick={() => scrollToSection(s.id)}
                // 32px tap target around a 6px dot — the dot alone would be
                // far below the minimum comfortable touch size.
                className="pointer-events-auto absolute top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                style={{ left: `${s.range[0] * 100}%` }}
              >
                <span
                  className={`block h-1.5 w-1.5 rotate-45 border transition-all duration-300 ${
                    active
                      ? "scale-125 border-cyan bg-cyan shadow-[0_0_8px_rgba(76,201,240,0.9)]"
                      : "border-white/45 bg-space/80"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
