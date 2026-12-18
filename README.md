# Sai Prashaanth · From the sensor to the decision

My portfolio site: **https://zephyrsai.github.io/portfolio/**

Pick a signal (a camera frame, a shuttle hit, a tender PDF, a building sensor, a CUDA kernel or a fuel sale) and follow it up a six-layer stack, from firmware and field networks through edge inference, platforms and AI reasoning to the person who decides. Each step is a real project with measured results, and every number says how it was measured. A second view shows how my career climbed the same stack.

## How it's built

A single glass object follows you down the page and refolds for each section, like origami: a folded crystal in the hero, the six-layer stack in the signal journey (the active layer lights up), terraces for the atlas, a rising folded ribbon for the career, an open paper for research and a paper plane for contact. Every shape shares the same 84 facets, so a change of section reads as folding: facets peel, flip and land in a wave from the bottom up. Cards are liquid glass, so the object shows softly through them. It uses three.js r149 (MIT, vendored in `site/assets/vendor`); without WebGL the page falls back to the flat SVG stack.


Plain HTML, CSS and JavaScript modules with no framework and no build step. The atlas city and the career chart are hand-drawn SVG. Inter is self-hosted, there are no trackers, and the page respects reduced-motion settings.

- `site/index.html`: page structure
- `site/assets/js/content.js`: all the content, including every figure and how it was measured
- `site/assets/js/origami.js`: the folding glass object (shapes, fold animation, liquid-glass material)
- `site/assets/js/atlas.js`, `atlas-data.js`: the project city and its 55 projects
- `site/assets/js/app.js`: the signal journey, the career chart, motion and theme switching
- `site/assets/css/site.css`: light and dark themes

Keyboard: `1`–`6` pick a signal, `D` switches light and dark.

## Run it locally

```bash
python3 -m http.server 8790 --directory site
```

Every push to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

The earlier 3D "Cosmic Voyage" version is kept at the tag `cosmic-voyage`.
