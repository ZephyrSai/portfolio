/* The project atlas: an isometric city on six terraces, one per layer.
   Buildings are projects; signals climb a zigzag road from the firmware terrace to the decision terrace. */
import { LAYERS } from "./content.js";
import { DOMAINS, PROJECTS } from "./atlas-data.js";

const NS = "http://www.w3.org/2000/svg";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Isometric grid: P(c, r, z) -> screen. Same projection as the presentation kit's iso.js.
const TW = 46, TH = 23, OX = 430, OY = 214, COLS = 16, DEPTH = 3;
const P = (c, r, z = 0) => [OX + (c - r) * TW / 2, OY + (c + r) * TH / 2 - z];
const r0 = (n) => (6 - n) * DEPTH;               // L6 at the back, L1 at the front
const zTop = (n) => 14 + (n - 1) * 21;            // terraces rise as they go back
const pts = (a) => a.map((p) => p.join(",")).join(" ");
const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

function prism(parent, c, r, w, d, h, z0, cls) {
  const g = el("g", { class: cls }, parent);
  const t0 = P(c, r, z0 + h), t1 = P(c + w, r, z0 + h), t2 = P(c + w, r + d, z0 + h), t3 = P(c, r + d, z0 + h);
  const b1 = P(c + w, r, z0), b2 = P(c + w, r + d, z0), b3 = P(c, r + d, z0);
  el("polygon", { class: "s1", points: pts([t3, t2, b2, b3]) }, g);   // south face
  el("polygon", { class: "s2", points: pts([t1, t2, b2, b1]) }, g);   // east face
  el("polygon", { class: "top", points: pts([t0, t1, t2, t3]) }, g);
  return g;
}

export function atlas(root) {
  const stageEl = root.querySelector(".atlas-stage");
  const panel = root.querySelector("#atlas-panel");
  const tip = root.querySelector("#atlas-tip");
  const listEl = root.querySelector("#atlas-list");
  const filtersEl = root.querySelector("#atlas-filters");

  const svg = el("svg", { viewBox: "0 0 980 610", "aria-hidden": "true", preserveAspectRatio: "xMidYMid meet" });
  stageEl.prepend(svg);
  const gWorld = el("g", {}, svg);

  // Place buildings: two rows per terrace, grouped by domain.
  const order = DOMAINS.map((d) => d.id);
  const byLayer = LAYERS.map((L) => PROJECTS.filter((p) => p.l === L.n).sort((a, b) => order.indexOf(a.d) - order.indexOf(b.d)));
  const items = [];
  byLayer.forEach((list, li) => {
    const n = li + 1, back = Math.ceil(list.length / 2);
    list.forEach((p, i) => {
      const row = i < back ? 0 : 1, k = row ? i - back : i, count = row ? list.length - back : back;
      const step = 14.6 / Math.max(count, 1);
      const c = 0.7 + k * step + (row ? step * 0.35 : 0);
      const r = r0(n) + (row ? 1.62 : 0.32);
      const h = 18 + (p.f ? 30 : 0) + (hash(p.n) % 14);
      items.push({ p, n, c, r, h });
    });
  });

  // Draw back to front: each terrace slab, then its buildings (back row first).
  const nodes = new Map();
  for (let n = 6; n >= 1; n--) {
    const L = LAYERS[n - 1];
    const slab = prism(gWorld, 0, r0(n), COLS, DEPTH, zTop(n), 0, "slab");
    slab.style.setProperty("--c", `var(--${L.hue})`);
    slab.dataset.layer = n;
    // Road along the front edge of the terrace.
    const a = P(0.2, r0(n) + 2.78, zTop(n)), b = P(COLS - 0.2, r0(n) + 2.78, zTop(n));
    el("line", { class: "road", x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: `--c:var(--${L.hue})` }, gWorld);
    // Terrace label on its east face.
    const [lx, ly] = P(COLS, r0(n) + DEPTH * 0.55, zTop(n) * 0.5);
    const lab = el("text", { class: "t-lab", x: lx + 12, y: ly + 4, style: `--c:var(--${L.hue})` }, gWorld);
    lab.innerHTML = `<tspan class="n">L${n}</tspan> ${esc(L.name)}`;

    for (const it of items.filter((x) => x.n === n).sort((x, y) => (x.c + x.r) - (y.c + y.r))) {
      const dom = DOMAINS.find((d) => d.id === it.p.d);
      const g = prism(gWorld, it.c, it.r, 0.86, 0.86, it.h, zTop(n), "bld");
      g.style.setProperty("--c", `var(--${dom.hue})`);
      g.style.setProperty("--delay", `${(6 - n) * 0.05 + (it.c / COLS) * 0.35}s`);
      g.dataset.i = PROJECTS.indexOf(it.p);
      if (it.p.f) {
        const [bx, by] = P(it.c + 0.43, it.r + 0.43, zTop(n) + it.h);
        el("circle", { class: "beacon", cx: bx, cy: by - 5, r: 3.2 }, g);
      }
      nodes.set(PROJECTS.indexOf(it.p), { g, it });
    }
  }

  // The climbing road: zigzag through every terrace, from L1 (front) up to L6 (back).
  const route = [];
  for (let n = 1; n <= 6; n++) {
    const rr = r0(n) + 2.78, z = zTop(n), west = 0.4, east = COLS - 0.4;
    const [s, e] = n % 2 ? [west, east] : [east, west];
    route.push({ c: s, r: rr, z, n }, { c: e, r: rr, z, n });
  }
  const screen = route.map((q) => ({ xy: P(q.c, q.r, q.z), n: q.n }));
  const seg = [];
  let total = 0;
  for (let i = 1; i < screen.length; i++) {
    const [x0, y0] = screen[i - 1].xy, [x1, y1] = screen[i].xy, len = Math.hypot(x1 - x0, y1 - y0);
    seg.push({ x0, y0, x1, y1, len, start: total, n: screen[i].n });
    total += len;
  }
  el("polyline", { class: "climb", points: screen.map((s) => s.xy.join(",")).join(" ") }, gWorld);
  const gPk = el("g", {}, svg);
  const packets = Array.from({ length: 9 }, (_, i) => {
    const g = el("g", { class: "pk" }, gPk);
    el("circle", { class: "halo", r: 7 }, g);
    el("circle", { class: "dot", r: 2.8 }, g);
    return { g, s: (i / 9) * total };
  });
  const at = (s) => {
    s = ((s % total) + total) % total;
    const k = seg.find((q) => s >= q.start && s < q.start + q.len) || seg[seg.length - 1];
    const t = (s - k.start) / k.len;
    return [k.x0 + (k.x1 - k.x0) * t, k.y0 + (k.y1 - k.y0) * t, k.n];
  };
  let running = false, last = 0, raf = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const p of packets) {
      p.s += dt * 70;
      const [x, y, n] = at(p.s);
      p.g.setAttribute("transform", `translate(${x} ${y})`);
      p.g.style.setProperty("--c", `var(--${LAYERS[n - 1].hue})`);
    }
    if (running) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  if (reduce) packets.forEach((p) => { const [x, y, n] = at(p.s); p.g.setAttribute("transform", `translate(${x} ${y})`); p.g.style.setProperty("--c", `var(--${LAYERS[n - 1].hue})`); });

  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { root.classList.add("built"); start(); } else stop();
  }), { threshold: 0.15 }).observe(stageEl);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : root.classList.contains("built") && start()));

  /* ---- filters ---- */
  let filter = null;
  filtersEl.innerHTML = `<button class="chip" type="button" data-d="" aria-pressed="true"><i style="--c:var(--text)"></i>All ${PROJECTS.length}</button>` +
    DOMAINS.map((d) => `<button class="chip" type="button" data-d="${d.id}" aria-pressed="false" style="--c:var(--${d.hue})"><i></i>${esc(d.name)} ${PROJECTS.filter((p) => p.d === d.id).length}</button>`).join("");
  filtersEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    filter = b.dataset.d || null;
    filtersEl.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    for (const [i, { g }] of nodes) g.classList.toggle("dim", !!filter && PROJECTS[i].d !== filter);
    listEl.querySelectorAll("button").forEach((x) => x.classList.toggle("dim", !!filter && PROJECTS[+x.dataset.i].d !== filter));
  });

  /* ---- list (every project, by layer) ---- */
  listEl.innerHTML = LAYERS.slice().reverse().map((L) => `
    <div class="col" style="--c:var(--${L.hue})"><p class="lh">L${L.n} · ${esc(L.name)}</p>
      ${byLayer[L.n - 1].map((p) => `<button type="button" data-i="${PROJECTS.indexOf(p)}" style="--c:var(--${DOMAINS.find((d) => d.id === p.d).hue})"><i></i>${esc(p.n)}</button>`).join("")}
    </div>`).join("");

  /* ---- hover, select ---- */
  let sel = -1;
  const show = (i) => {
    const p = PROJECTS[i], L = LAYERS[p.l - 1], dom = DOMAINS.find((d) => d.id === p.d);
    panel.style.setProperty("--c", `var(--${dom.hue})`);
    panel.innerHTML = `
      <p class="kick"><span class="pill">${esc(dom.name)}</span><span>L${L.n} · ${esc(L.name)}</span></p>
      <h3>${esc(p.n)}</h3>
      <p class="meta">${esc(p.w)} · ${esc(p.y)}</p>
      <p class="line">${esc(p.t)}</p>
      ${p.href ? `<a class="go" href="${p.href}">Open it →</a>` : `<p class="priv">Client or private work: no public link.</p>`}
      <p class="sib-h">Also on this terrace</p>
      <div class="sibs">${byLayer[p.l - 1].filter((q) => q !== p).map((q) => `<button type="button" data-i="${PROJECTS.indexOf(q)}" style="--c:var(--${DOMAINS.find((d) => d.id === q.d).hue})">${esc(q.n)}</button>`).join("")}</div>`;
  };
  panel.addEventListener("click", (e) => { const b = e.target.closest(".sibs button"); if (b) select(+b.dataset.i); });
  const select = (i) => {
    if (sel >= 0) nodes.get(sel)?.g.classList.remove("sel");
    sel = i; nodes.get(i)?.g.classList.add("sel");
    listEl.querySelectorAll("button").forEach((b) => b.classList.toggle("on", +b.dataset.i === i));
    show(i);
  };
  const tipAt = (i) => {
    const n = nodes.get(i); if (!n) return;
    const r = n.g.getBoundingClientRect(), host = stageEl.getBoundingClientRect();
    tip.textContent = PROJECTS[i].n;
    tip.style.transform = `translate(${r.left - host.left + r.width / 2}px, ${r.top - host.top - 8}px) translate(-50%, -100%)`;
    tip.classList.add("on");
  };
  svg.addEventListener("pointerover", (e) => { const g = e.target.closest(".bld"); if (g) { g.classList.add("hov"); tipAt(+g.dataset.i); } });
  svg.addEventListener("pointerout", (e) => { const g = e.target.closest(".bld"); if (g) { g.classList.remove("hov"); tip.classList.remove("on"); } });
  svg.addEventListener("click", (e) => { const g = e.target.closest(".bld"); if (g) select(+g.dataset.i); });
  listEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { select(+b.dataset.i); if (innerWidth < 900) panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }); } });
  listEl.addEventListener("pointerover", (e) => { const b = e.target.closest("button"); if (b) { nodes.get(+b.dataset.i)?.g.classList.add("hov"); tipAt(+b.dataset.i); } });
  listEl.addEventListener("pointerout", (e) => { const b = e.target.closest("button"); if (b) { nodes.get(+b.dataset.i)?.g.classList.remove("hov"); tip.classList.remove("on"); } });

  select(PROJECTS.findIndex((p) => p.n === "TenderIQ platform"));
}
