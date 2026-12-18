# Sai Prashaanth · From the sensor to the decision

My portfolio site: **https://zephyrsai.github.io/portfolio/**

Pick a signal (a camera frame, a shuttle hit, a tender PDF, a building sensor, a CUDA kernel or a fuel sale) and follow it up a six-layer stack, from firmware and field networks through edge inference, platforms and AI reasoning to the person who decides. Each step is a real project with measured results, and every number says how it was measured. A second view shows how my career climbed the same stack.

## How it's built

Plain HTML, CSS and JavaScript modules with no framework and no build step. The isometric stack, the moving signal and the career chart are hand-drawn SVG. Inter is self-hosted, there are no trackers, and the page respects reduced-motion settings.

- `site/index.html`: page structure
- `site/assets/js/content.js`: all the content, including every figure and how it was measured
- `site/assets/js/app.js`: the stack, the signal journey, the career chart and theme switching
- `site/assets/css/site.css`: light and dark themes

Keyboard: `1`–`6` pick a signal, `D` switches light and dark.

## Run it locally

```bash
python3 -m http.server 8790 --directory site
```

Every push to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

The earlier 3D "Cosmic Voyage" version is kept at the tag `cosmic-voyage`.
