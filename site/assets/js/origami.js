/* Origami in liquid glass.
   One set of glass facets that refolds into a new shape for each section:
   crystal (hero) -> six-layer stack (signals) -> terraces (atlas) -> rising folded ribbon (career)
   -> open paper (research) -> paper plane (contact).
   Every shape has the same number of triangles; facets fly, flip and land in a staggered wave,
   so the change reads as folding rather than fading. Uses the global THREE (r149, vendored). */

const T = 84;                       // facets shared by every shape
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ shapes */
// Each shape returns { tris: [[a,b,c]...], tags: [layer or 0] } with points as [x,y,z].
const add = (o, a, b, c, tag = 0) => { o.tris.push([a, b, c]); o.tags.push(tag); };
function box(o, x0, x1, y0, y1, z0, z1, tag) {
  const p = (x, y, z) => [x, y, z];
  const v = [p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0), p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)];
  const q = (a, b, c, d) => { add(o, v[a], v[b], v[c], tag); add(o, v[a], v[c], v[d], tag); };
  q(3, 2, 6, 7); q(0, 4, 5, 1); q(4, 7, 6, 5); q(0, 1, 2, 3); q(1, 5, 6, 2); q(0, 3, 7, 4);
}

function crystal() {      // a folded paper star: every face of an icosahedron raised into a pyramid
  const o = { tris: [], tags: [] }, g = (1 + Math.sqrt(5)) / 2;
  const V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]]
    .map((v) => { const l = Math.hypot(...v); return v.map((x) => (x / l) * 0.95); });
  const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (const [a, b, c] of F) {
    const A = V[a], B = V[b], C = V[c], m = [0, 1, 2].map((i) => (A[i] + B[i] + C[i]) / 3), l = Math.hypot(...m);
    const apex = m.map((x) => (x / l) * 1.42);
    add(o, A, B, apex); add(o, B, C, apex); add(o, C, A, apex);
  }
  return o;
}

function stack() {        // six thin glass plates, L1 at the bottom
  const o = { tris: [], tags: [] };
  for (let n = 1; n <= 6; n++) { const y = -1.05 + (n - 1) * 0.42; box(o, -0.82, 0.82, y, y + 0.05, -0.82, 0.82, n); }
  return o;
}

function terraces() {     // six terraces climbing toward the back, like the atlas city
  const o = { tris: [], tags: [] };
  for (let k = 0; k < 6; k++) {
    const z0 = 0.95 - (k + 1) * 0.32, z1 = 0.95 - k * 0.32;
    box(o, -1.0, 1.0, -0.75, -0.75 + 0.16 + k * 0.2, z0, z1, k + 1);
  }
  return o;
}

function ribbon() {       // a strip of paper folded like an accordion, rising as it goes
  const o = { tris: [], tags: [] }, N = 21;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N;
    const P = (t, side) => {
      const x = -1.15 + t * 2.3, y = -0.9 + t * 1.8 + (Math.floor(t * N) % 2 ? 0.05 : -0.05);
      const z = (i % 2 ? 0.34 : -0.34) * (t === t0 ? 1 : -1) + side * 0.48;
      return [x, y, z];
    };
    const a = P(t0, -1), b = P(t1, -1), c = P(t1, 1), d = P(t0, 1);
    add(o, a, b, c, 1 + Math.floor(t0 * 6)); add(o, a, c, d, 1 + Math.floor(t0 * 6));
  }
  return o;
}

function paper() {        // an open document: two curved pages either side of a spine
  const o = { tris: [], tags: [] }, cols = 5, rows = 4, W = 1.2, H = 1.5;
  for (const side of [-1, 1]) {
    const P = (u, v) => { const x = side * u * W, y = -H / 2 + v * H; const z = u * 0.62 + Math.sin(u * Math.PI) * 0.1 - 0.3; return [x, y, z]; };
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const a = P(i / cols, j / rows), b = P((i + 1) / cols, j / rows), c = P((i + 1) / cols, (j + 1) / rows), d = P(i / cols, (j + 1) / rows);
      if (side > 0) { add(o, a, b, c, 5); add(o, a, c, d, 5); } else { add(o, a, c, b, 4); add(o, a, d, c, 4); }
    }
  }
  return o;
}

function plane() {        // a paper plane, subdivided so it has enough facets to fold into
  const o = { tris: [], tags: [] };
  const nose = [0, 0, -1.25], wl = [-0.95, 0.12, 0.62], wr = [0.95, 0.12, 0.62], ctr = [0, 0.02, 0.62], keel = [0, -0.38, 0.62];
  const sub = (a, b, c, d, tag) => {
    if (d === 0) { add(o, a, b, c, tag); return; }
    const m = (p, q) => p.map((x, i) => (x + q[i]) / 2), ab = m(a, b), bc = m(b, c), ca = m(c, a);
    sub(a, ab, ca, d - 1, tag); sub(ab, b, bc, d - 1, tag); sub(ca, bc, c, d - 1, tag); sub(ab, bc, ca, d - 1, tag);
  };
  sub(nose, wl, ctr, 2, 6); sub(nose, ctr, wr, 2, 6); sub(nose, ctr, keel, 1, 5); sub(nose, keel, ctr, 1, 5);
  return o;
}

// Bring every shape to exactly T facets, ordered bottom-up so neighbours fold into neighbours.
function normalise(s) {
  const items = s.tris.map((t, i) => ({ t, tag: s.tags[i] }));
  const n = items.length;
  for (let k = 0; items.length < T; k++) {             // spare facets start folded flat inside a real one
    const src = items[Math.floor((k * 7919) % n)].t;
    const m = [0, 1, 2].map((i) => (src[0][i] + src[1][i] + src[2][i]) / 3);
    items.push({ t: [m, m, m], tag: 0 });
  }
  items.length = T;
  const cen = (t) => [0, 1, 2].map((i) => (t[0][i] + t[1][i] + t[2][i]) / 3);
  items.sort((a, b) => { const A = cen(a.t), B = cen(b.t); return A[1] - B[1] || Math.atan2(A[2], A[0]) - Math.atan2(B[2], B[0]); });
  return items;
}

const SHAPES = { crystal: normalise(crystal()), stack: normalise(stack()), terraces: normalise(terraces()), ribbon: normalise(ribbon()), paper: normalise(paper()), plane: normalise(plane()) };

/* ------------------------------------------------------------------ helpers */
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ------------------------------------------------------------------ main */
export function origami({ docks, onReady } = {}) {
  if (!window.THREE) return null;
  const THREE = window.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;

  const canvas = renderer.domElement;
  canvas.className = "origami";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 8);

  // Environment for the glass to reflect: soft panels in the brand colours.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x0b1020);
  const panel = (color, w, h, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  panel(0x8c6cf5, 8, 4, -6, 3, -2, Math.PI / 3);
  panel(0x3f8ce8, 10, 3, 0, -4, -6, 0, -0.4);
  panel(0x2ed8a8, 6, 6, 6, 1, 0, -Math.PI / 2.4);
  panel(0xffffff, 12, 0.6, 0, 6, 0, 0, Math.PI / 2);
  panel(0xffffff, 0.5, 8, -4, 0, 5, Math.PI / 2);
  panel(0xf2b84b, 3, 2, 3, -3, 5, Math.PI);
  scene.environment = pmrem.fromScene(env, 0.035).texture;

  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a1f3a, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-4, 6, 5); scene.add(key);

  // Geometry shared by the glass (back and front passes) and the crease lines.
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(T * 9), col = new Float32Array(T * 9);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = (side) => new THREE.MeshPhysicalMaterial({
    vertexColors: true, side, transparent: true, opacity: 0.6, depthWrite: false,
    roughness: 0.06, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.05,
    iridescence: 0.55, iridescenceIOR: 1.35, envMapIntensity: 1.5, flatShading: true,
  });
  const back = new THREE.Mesh(geo, mat(THREE.BackSide)); back.renderOrder = 1;
  const front = new THREE.Mesh(geo, mat(THREE.FrontSide)); front.renderOrder = 2;
  const lgeo = new THREE.BufferGeometry();
  const lpos = new Float32Array(T * 18);
  lgeo.setAttribute("position", new THREE.BufferAttribute(lpos, 3));
  const lines = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false }));
  lines.renderOrder = 3;
  const obj = new THREE.Group(); obj.add(back, front, lines); scene.add(obj);

  // The signal: a glowing bead that sits on the active plate of the stack.
  const bead = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), new THREE.MeshBasicMaterial({ color: 0x2ed8a8, transparent: true, opacity: 0.55, depthWrite: false }));
  bead.add(core, halo); bead.renderOrder = 4; obj.add(bead);

  /* ---- colours ---- */
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const C = (v) => new THREE.Color(css(v) || "#ffffff");
  let pal = {};
  const readTheme = () => {
    const light = document.documentElement.dataset.theme === "light";
    pal = {
      light,
      glass: new THREE.Color(light ? 0xe9f0ff : 0x9db3e8),
      layers: [1, 2, 3, 4, 5, 6].map((n) => C(`--l${n}`)),
      grad: [C("--violet"), C("--blue"), C("--brand")],
      line: new THREE.Color(light ? css("--blue") : "#9fc3ff"),
    };
    lines.material.color = pal.line;
    lines.material.opacity = light ? 0.7 : 0.45;
    for (const m of [back.material, front.material]) m.opacity = light ? 0.5 : 0.5;
    renderer.toneMappingExposure = light ? 1.0 : 0.92;
  };
  readTheme();
  new MutationObserver(readTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // Colour of facet i in a shape: layer hue for tagged shapes, a violet-blue-teal gradient by height otherwise.
  let active = 0, skip = new Set();
  const facetColour = (shape, i, out) => {
    const it = SHAPES[shape][i];
    const y = (it.t[0][1] + it.t[1][1] + it.t[2][1]) / 3;
    if (shape === "stack" && it.tag) {
      const c = pal.layers[it.tag - 1].clone();
      const on = it.tag === active, off = skip.has(it.tag);
      out.copy(pal.glass).lerp(c, on ? 0.95 : off ? 0.1 : pal.light ? 0.42 : 0.55);
      if (on) out.multiplyScalar(1.25);
      return;
    }
    const t = clamp((y + 1.2) / 2.4), g = pal.grad;
    const c = t < 0.5 ? g[0].clone().lerp(g[1], t * 2) : g[1].clone().lerp(g[2], (t - 0.5) * 2);
    out.copy(pal.glass).lerp(c, pal.light ? 0.62 : 0.55);
  };

  /* ---- state driven by scroll ---- */
  let from = docks[0], to = docks[0], p = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  const sectionState = () => {
    const vh = innerHeight;
    const tops = docks.map((d) => d.section.getBoundingClientRect().top);
    let k = 0;
    for (let i = 0; i < docks.length; i++) if (tops[i] <= vh * 0.35) k = i;
    const next = Math.min(k + 1, docks.length - 1);
    const q = next === k ? 0 : clamp((vh * 0.92 - tops[next]) / (vh * 0.57));
    from = docks[k]; to = docks[next]; p = q;
  };

  // Where a dock wants the object: centred on an element's box (or a fixed screen spot), scaled to fit it.
  const vFov = (camera.fov * Math.PI) / 180, halfH = Math.tan(vFov / 2) * camera.position.z;
  const dockPose = (d) => {
    let cx, cy, size;
    const mobile = innerWidth < 900;
    const spot = (mobile && d.mobile) || d;
    if (spot.el) {
      const el = typeof spot.el === "string" ? document.querySelector(spot.el) : spot.el;
      const r = el ? el.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
      cx = r.left + r.width * (spot.fx ?? 0.5); cy = r.top + r.height * (spot.fy ?? 0.5); size = Math.min(r.width, r.height) * (spot.fill ?? 0.8);
    } else {
      cx = innerWidth * (0.5 + (spot.x ?? 0) / 2); cy = innerHeight * (0.5 - (spot.y ?? 0) / 2); size = Math.min(innerWidth, innerHeight) * (spot.size ?? 0.5);
    }
    const worldPerPx = (2 * halfH) / innerHeight;
    return { x: (cx - innerWidth / 2) * worldPerPx, y: -(cy - innerHeight / 2) * worldPerPx, s: (size * worldPerPx) / 2.6, op: spot.opacity ?? d.opacity ?? 1 };
  };

  /* ---- per-frame build ---- */
  const tmpA = new THREE.Color(), tmpB = new THREE.Color(), q = new THREE.Quaternion(), axis = new THREE.Vector3(), v3 = new THREE.Vector3();
  let t0 = performance.now(), running = true, raf = 0;
  const frame = (now) => {
    const time = (now - t0) / 1000;
    sectionState();
    pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06;

    const A = SHAPES[from.shape], B = SHAPES[to.shape];
    for (let i = 0; i < T; i++) {
      // Stagger: lower facets fold first, so the change ripples up the object.
      const delay = (i / T) * 0.45 + rnd(i) * 0.08;
      const k = reduce ? (p > 0.5 ? 1 : 0) : smooth(clamp((p - delay) / 0.47));
      const a = A[i].t, b = B[i].t;
      const pts = [0, 1, 2].map((j) => [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k), lerp(a[j][2], b[j][2], k)]);
      // Mid-fold, each facet lifts away from the centre and flips about its own axis like paper.
      const lift = Math.sin(k * Math.PI);
      if (lift > 0.001 && !reduce) {
        const m = [0, 1, 2].map((d) => (pts[0][d] + pts[1][d] + pts[2][d]) / 3);
        const len = Math.hypot(...m) || 1;
        axis.set(rnd(i + 1) - 0.5, rnd(i + 2) - 0.5, rnd(i + 3) - 0.5).normalize();
        q.setFromAxisAngle(axis, lift * (0.7 + 0.5 * rnd(i + 4)));
        for (const pt of pts) {
          v3.set(pt[0] - m[0], pt[1] - m[1], pt[2] - m[2]).applyQuaternion(q);
          pt[0] = m[0] + v3.x + (m[0] / len) * lift * 0.18;
          pt[1] = m[1] + v3.y + (m[1] / len) * lift * 0.18;
          pt[2] = m[2] + v3.z + (m[2] / len) * lift * 0.18;
        }
      }
      for (let j = 0; j < 3; j++) pos.set(pts[j], i * 9 + j * 3);
      const e = i * 18;
      lpos.set(pts[0], e); lpos.set(pts[1], e + 3); lpos.set(pts[1], e + 6); lpos.set(pts[2], e + 9); lpos.set(pts[2], e + 12); lpos.set(pts[0], e + 15);
      facetColour(from.shape, i, tmpA); facetColour(to.shape, i, tmpB); tmpA.lerp(tmpB, k);
      for (let j = 0; j < 3; j++) col.set([tmpA.r, tmpA.g, tmpA.b], i * 9 + j * 3);
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    lgeo.attributes.position.needsUpdate = true;

    // Place, scale and turn the object between the two docks.
    const e = smooth(p), P0 = dockPose(from), P1 = dockPose(to);
    obj.position.set(lerp(P0.x, P1.x, e), lerp(P0.y, P1.y, e), 0);
    obj.scale.setScalar(lerp(P0.s, P1.s, e));
    const spin = reduce ? 0 : time;
    const R = (d) => [d.rx ?? 0.4, (d.ry ?? 0) + (d.spin ? spin * d.spin : 0) + Math.sin(spin * 0.4) * (d.sway ?? 0.08), d.rz ?? 0];
    const r0 = R(from), r1 = R(to);
    obj.rotation.set(lerp(r0[0], r1[0], e) + pointer.y * 0.25, lerp(r0[1], r1[1], e) + pointer.x * 0.5, lerp(r0[2], r1[2], e));
    obj.position.y += reduce ? 0 : Math.sin(time * 0.8) * 0.04;
    const op = lerp(P0.op, P1.op, e);
    for (const m of [back.material, front.material]) m.opacity = 0.5 * op;
    lines.material.opacity = (pal.light ? 0.7 : 0.45) * op;

    // The bead rides the active plate while the stack is showing.
    const onStack = (from.shape === "stack" ? 1 - e : 0) + (to.shape === "stack" ? e : 0);
    bead.visible = onStack > 0.05 && active > 0;
    if (bead.visible) {
      const ty = -1.05 + (active - 1) * 0.42 + 0.17;
      bead.position.y += (ty - bead.position.y) * 0.12;
      bead.scale.setScalar(onStack * (1 + Math.sin(time * 4) * 0.08));
      halo.material.color.copy(pal.layers[active - 1]);
    }

    // On phones the pinned journey stage has a frosted backing; lift the glass above it while the stack shows.
    const lift = innerWidth < 900 && onStack > 0.5 ? "6" : "0";
    if (canvas.style.zIndex !== lift) canvas.style.zIndex = lift;

    const w = innerWidth, h = innerHeight;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  };
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  raf = requestAnimationFrame(frame);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (!running) { running = true; raf = requestAnimationFrame(frame); }
  });

  // QA hook: lets a test read the pose and force a frame without waiting for the browser.
  window.__origami = { obj, camera, renderer, frame: () => frame(performance.now()), state: () => ({ from: from.shape, to: to.shape, p }) };
  onReady && onReady();
  return {
    setLayer(n, skipped = []) { active = n; skip = new Set(skipped); },
  };
}
