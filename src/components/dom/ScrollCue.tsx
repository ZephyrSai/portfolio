"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { sectionAt, inHold, type SectionId } from "@/lib/journey";
import { useScrollRaf } from "@/lib/scroll";
import { useCoarsePointer } from "@/lib/media";

/**
 * The landing cue.
 *
 * The journey plateaus at every landmark (see `flightProgress`), which means
 * you can come to a complete stop and nothing on screen tells you whether
 * you've arrived, whether there's more to read, or that the thing in front of
 * you is interactive. This fills that gap: park inside a section's hold window
 * and, after a beat, a pill fades in saying what you can do here and that
 * scrolling continues the voyage.
 *
 * It only appears once you've actually stopped — while you're scrolling it
 * stays out of the way.
 */

/** Idle threshold in progress units/second. One screen/sec ≈ 0.05. */
const IDLE_VELOCITY = 0.006;
/** How long you must be parked before the cue offers itself. */
const IDLE_DELAY_MS = 750;

type Cue = {
  /** What you can do right here, if anything. */
  action?: string;
  /** Whether to show the "keep scrolling" affordance. */
  cont: boolean;
};

const CUES: Partial<Record<SectionId, Cue>> = {
  about: { cont: true },
  experience: { action: "Tap a company to switch missions", cont: true },
  skills: { cont: true },
  patents: { action: "Scroll the panel to read all four", cont: true },
  projects: { action: "Tap a card to open its mission brief", cont: true },
  contact: { action: "Tap the address to open your mail app", cont: true },
  // hero has its own "Scroll To Explore" indicator; launch is pure motion
};

function Chevron() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function ScrollCue() {
  const coarse = useCoarsePointer();
  const [visible, setVisible] = useState<SectionId | null>(null);

  // Mutable tracking — the rAF path must never call setState per frame.
  const state = useRef({ since: 0, shown: null as SectionId | null });

  useScrollRaf((p, v) => {
    const s = state.current;
    const now = performance.now();
    const parked = Math.abs(v) < IDLE_VELOCITY && inHold(p);

    if (!parked) {
      s.since = now;
      if (s.shown !== null) {
        s.shown = null;
        setVisible(null);
      }
      return;
    }

    if (now - s.since < IDLE_DELAY_MS) return;
    const id = sectionAt(p);
    const next = CUES[id] ? id : null;
    if (next !== s.shown) {
      s.shown = next;
      setVisible(next);
    }
  });

  const cue = visible ? CUES[visible] : null;
  const action = cue?.action
    ? coarse
      ? cue.action
      : cue.action.replace(/^Tap /, "Click ")
    : null;

  return (
    // On small screens the bottom edge belongs to the panel sheets, so the cue
    // rides under the mobile rail instead; on desktop it takes its natural
    // place at the foot of the screen.
    <div className="pointer-events-none fixed inset-x-0 top-[104px] z-30 flex justify-center px-4 lg:bottom-7 lg:top-auto">
      <AnimatePresence mode="wait">
        {cue && (
          <motion.div
            key={visible}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="glass flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full px-4 py-2 lg:gap-4 lg:px-5"
          >
            {action && (
              <>
                <span className="font-mono text-[9px] leading-tight tracking-[0.14em] text-hud lg:text-[10px] lg:tracking-[0.18em]">
                  {action.toUpperCase()}
                </span>
                <span
                  aria-hidden
                  className="h-3 w-px shrink-0 bg-white/25"
                />
              </>
            )}
            <span className="flex shrink-0 items-center gap-1.5 text-cyan-bright">
              <span className="font-mono text-[9px] tracking-[0.14em] text-white/45 lg:text-[10px] lg:tracking-[0.18em]">
                SCROLL
              </span>
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                className="flex"
              >
                <Chevron />
              </motion.span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
