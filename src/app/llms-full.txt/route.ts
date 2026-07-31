import {
  ARCHIVE_URL,
  EXPERIENCE,
  PATENTS,
  PROFILE,
  PROJECTS,
  SITE_URL,
  SKILLS,
  SOCIAL_LINKS,
} from "@/lib/data";

/**
 * The complete plain-text mirror of the portfolio, for language models and
 * crawlers that don't run JavaScript.
 *
 * Generated from `data.ts` rather than hand-written, so it can never drift
 * out of sync with the site. `llms.txt` stays hand-curated — it's the short
 * index that points here.
 */
export const dynamic = "force-static";

const CATEGORY_HEADINGS: Record<string, string> = {
  flagship: "Delivered systems",
  labs: "Open labs & platforms",
  play: "Experiments, apps & games",
};

function buildDocument(): string {
  const out: string[] = [];

  out.push(`# ${PROFILE.name} — ${PROFILE.role}`, "");
  out.push(`> ${PROFILE.bio}`, "");

  out.push(`- Name: ${PROFILE.name}`);
  out.push(`- Role: ${PROFILE.role}`);
  out.push(`- Location: ${PROFILE.location}`);
  out.push(`- Email: ${PROFILE.email}`);
  out.push(`- Website: ${SITE_URL}/`);
  for (const { key, href } of SOCIAL_LINKS) {
    out.push(`- ${key[0].toUpperCase()}${key.slice(1)}: ${href}`);
  }
  out.push(`- Résumé: ${SITE_URL}${PROFILE.resume}`, "");

  out.push("## About", "");
  out.push(PROFILE.about.lead, "");
  out.push(PROFILE.about.p2, "");
  out.push(PROFILE.about.p3, "");

  out.push("### Education & credentials", "");
  for (const c of PROFILE.about.credentials) out.push(`- ${c}`);
  out.push("");

  out.push("## Experience", "");
  for (const job of EXPERIENCE) {
    out.push(`### ${job.title} — ${job.company}`);
    out.push(`${job.range} · ${job.location}`, "");
    out.push(job.blurb, "");
    for (const point of job.points) out.push(`- ${point}`);
    out.push("");
  }

  out.push("## Patents", "");
  out.push(
    `${PATENTS.length} patents as inventor / co-inventor, all arising from the Cloud FCC system at DigitalPetro.`,
    ""
  );
  for (const p of PATENTS) {
    out.push(`### ${p.mark}. ${p.title}`);
    const meta = [p.role, p.assignee, p.status, p.number, p.jurisdiction]
      .filter(Boolean)
      .join(" · ");
    out.push(meta, "");
    out.push(p.description, "");
  }

  out.push("## Skills", "");
  for (const s of SKILLS) out.push(`- **${s.name}:** ${s.items}`);
  out.push("");

  out.push("## Projects", "");
  for (const [category, heading] of Object.entries(CATEGORY_HEADINGS)) {
    const group = PROJECTS.filter((p) => p.category === category);
    if (!group.length) continue;
    out.push(`### ${heading}`, "");
    for (const p of group) {
      out.push(`#### ${p.title}`);
      out.push(`${p.meta} — ${p.tagline}`, "");
      out.push(p.description, "");
      out.push(`Built with: ${p.tags.join(", ")}.`);
      if (p.link) out.push(`Link: ${p.link}`);
      out.push("");
    }
  }

  out.push("## Contact", "");
  out.push(`- Email: ${PROFILE.email}`);
  out.push(`- Location: ${PROFILE.location}`);
  out.push(`- Full archive: ${ARCHIVE_URL}`);
  out.push("");

  return out.join("\n");
}

export function GET() {
  return new Response(buildDocument(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
