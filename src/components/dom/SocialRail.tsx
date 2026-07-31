"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { PROFILE, SOCIAL_LINKS } from "@/lib/data";
import { EMAIL_ICON, SOCIAL_ICONS, SOCIAL_LABELS } from "./socialIcons";

type Link = { label: string; href: string; external: boolean; icon: ReactNode };

/** Whatever socials are filled in, plus email — which is always there. */
const LINKS: Link[] = [
  ...SOCIAL_LINKS.map(({ key, href }) => ({
    label: SOCIAL_LABELS[key],
    href,
    external: true,
    icon: SOCIAL_ICONS[key],
  })),
  {
    label: "Email",
    href: `mailto:${PROFILE.email}`,
    external: false,
    icon: EMAIL_ICON,
  },
];

export default function SocialRail() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 1.6, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed bottom-0 left-6 z-30 hidden flex-col items-center gap-5 lg:flex"
    >
      {LINKS.map((link) => (
        <a
          key={link.label}
          href={link.href}
          aria-label={link.label}
          data-cursor
          className="pointer-events-auto text-star/50 transition-all duration-300 hover:-translate-y-0.5 hover:text-cyan"
          {...(link.external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {link.icon}
        </a>
      ))}

      {/* rail line down to the screen edge */}
      <span className="h-24 w-px bg-white/25" />
    </motion.div>
  );
}
