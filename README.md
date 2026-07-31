# Cosmic Voyage — Sai Prashaanth

A scroll-driven 3D portfolio. You pilot a rocket from a launchpad through deep
space, and every section of the portfolio is a landmark on the flight path:

**launch → Earth** (about) **→ ISS station** (work log) **→ a corridor of skill
cards → a belt of gold monoliths** (patents) **→ a ringed gas giant** with project
cards in orbit **→ the Sun** (contact), ending in a slow-motion kamikaze impact
that fully rewinds as you scroll back up.

Scrolling *is* flying: progress `0→1` drives a keyframed camera and rocket along
the route. Nothing scrolls in the document — the page is a tall empty runway whose
scroll position is read as a progress value and fed to the scene.

**Live:** https://zephyrsai.github.io/portfolio

---

## Getting started

```bash
npm install
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts: `npm run build` · `npm run lint`.

### Deploying to GitHub Pages

The site is a **static export** — `npm run build:pages` writes a plain `out/`
directory, and `.github/workflows/deploy.yml` publishes it on every push to
`main`. Enable it once under **Settings → Pages → Source: GitHub Actions**.

`NEXT_PUBLIC_BASE_PATH` must equal the repository name (`/portfolio`), because a
project page is served from `https://<user>.github.io/<repo>/`. It is baked into
the bundle at build time.

> **Adding files to `/public`?** Reference them through `asset()` from
> [`src/lib/config.ts`](src/lib/config.ts). Next rewrites the base path into
> `<Link>` and its own `_next/*` URLs, but *not* into plain strings — and this
> scene fetches ~20 textures, three GLB models and an HDRI by raw path. Miss one
> and it 404s on Pages while working perfectly on localhost.

To preview the real thing locally:

```bash
npm run build:pages && npm run serve:out
```

> The Turbopack dev server must be **restarted** to pick up new files added to
> `/public`.

---

## Changing the content

**Everything the site says lives in one file: [`src/lib/data.ts`](src/lib/data.ts).**
Edit it and the 3D cards, the HUD panels, the screen-reader mirror, the JSON-LD,
the OG card and `/llms-full.txt` all follow — none of them are hand-maintained
copies.

| Collection | Drives |
|---|---|
| `PROFILE` | Hero name, status chip, about panel, contact, résumé link |
| `SOCIAL_LINKS` | Social rail, contact panel, schema.org `sameAs` — derived from the non-null entries in `PROFILE.socials` |
| `EXPERIENCE` | The tabbed Work panel |
| `SKILLS` | The 3D holographic skill cards in the corridor |
| `PATENTS` | The monoliths in the patent belt + its HUD panel |
| `PROJECTS` | The cards orbiting the gas giant + the detail modal |

**Projects** carry a `category` that decides which orbital lane they fly in —
`flagship` (delivered systems) closest in, `labs` (open, hosted work) in the
middle, `play` (experiments and games) furthest out. Cards space themselves evenly
*within* their lane, so adding one never re-spaces the others.

**Patents** intentionally ship with `number`, `jurisdiction` and `filed` set to
`null` so nothing unverified is published. Fill them in and they appear
automatically everywhere.

To change the **flight itself** — section ranges, landmark positions, camera and
rocket keyframes — edit [`src/lib/journey.ts`](src/lib/journey.ts) first, then the
components. [`docs/CONTEXT.md`](docs/CONTEXT.md) is the full architecture
reference; read it before making structural changes.

**Where things sit on screen is solved, not guessed.** `scripts/solve.mts`
computes world positions for the skill cards and patent monoliths from target
screen positions against the real camera path, and `scripts/frame2.mts` verifies
that nothing visible ends up off-frame or behind the top banner — checked at
both desktop *and* portrait-phone aspect, since a narrow viewport crops
horizontally and is by far the harsher constraint. Re-run them with
`npx tsx scripts/frame2.mts` after re-pacing a leg.

---

## Credits

The **original concept, design and build** of this site — the space-voyage flow,
the scroll-as-flight architecture, the HUD language, the procedural scene work and
the slow-motion sun finale — are by **[Abhishek Badar](https://github.com/AbhishekBadar)**,
from his [portfolio project](https://github.com/AbhishekBadar/portfolio). This
version keeps his journey design and adds a patents landmark to it. Thank you for
open-sourcing it.

### Assets

- **Planet textures** — [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0)
- **HDRI lighting** — "Dikhololo Night" from [Poly Haven](https://polyhaven.com) (CC0)
- **3D models** (astronaut, spaceship) — [Quaternius Ultimate Space Kit](https://quaternius.com) (CC0)
- **ISS model** — [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources) (public domain, courtesy NASA)
- Everything else — rocket, nebula, rings, patent monoliths, all card and plaque
  artwork — is generated procedurally in code.

### Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
three.js + React Three Fiber + drei · postprocessing · Lenis · Motion · Zustand.
