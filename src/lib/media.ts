"use client";

import { useSyncExternalStore } from "react";

/**
 * SSR-safe media-query subscription.
 *
 * Server render always yields `false`, so anything gated on this must treat
 * "false" as the safe default and let the client correct it on hydration.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}

/** True on mouse/trackpad devices — the only place hover is a real signal. */
export function useFinePointer(): boolean {
  return useMediaQuery("(pointer: fine)");
}

/**
 * True on touch devices. Hover never fires here, so anything that relies on
 * it needs a tap equivalent and a visible affordance instead.
 */
export function useCoarsePointer(): boolean {
  return useMediaQuery("(pointer: coarse)");
}

/** Tailwind's `lg` breakpoint — where the side rails and nav links appear. */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
