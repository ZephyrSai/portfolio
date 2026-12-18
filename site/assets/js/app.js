import { LAYERS, SIGNALS, CAREER, PAPER, PATENTS, AWARDS } from "./content.js";
import { atlas } from "./atlas.js";
import { origami } from "./origami.js";

const NS = "http://www.w3.org/2000/svg";
const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const svgEl = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const FORM_NAME = { wave: "SIGNAL", bytes: "PACKET", frame: "FRAME", rows: "RECORD", tokens: "TOKENS", decision: "DECISION" };

/* ================================================================ theme */
const root = document.documentElement;
function setTheme(t) {
  root.dataset.theme = t;
  try { localStorage.setItem("sp-theme", t); } catch (e) {}
  $('meta[name="theme-color"]').setAttribute("content", t === "light" ? "#F3F5FA" : "#0A0E1A");
}
$("#theme").addEventListener("click", () => setTheme(root.dataset.theme === "light" ? "dark" : "light"));
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
  if (e.key === "d" || e.key === "D") setTheme(root.dataset.theme === "light" ? "dark" : "light");
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= SIGNALS.length) { selectSignal(SIGNALS[n - 1].id, true); }
});

/* ================================================================ stack */
// Isometric glass plates, one per layer. Geometry in viewBox units.
const G = { W: 600, H: 650, cx: 200, base: 548, gap: 84, h: 72, t: 11 };
const ISO = 0.866;
const plateY = (n) => G.base - (n - 1) * G.gap;

function icon(n, g) {
  // Drawn in plan view; the parent group maps plan to the plate's isometric plane.
  const p = (d, extra = {}) => svgEl("path", { d, ...extra }, g);
  if (n === 1) { // chip
    svgEl("rect", { x: -24, y: -24, width: 48, height: 48, rx: 6 }, g);
    svgEl("rect", { x: -11, y: -11, width: 22, height: 22, rx: 3, class: "f", opacity: ".35" }, g);
    for (const k of [-14, -5, 4, 13]) { p(`M${k} -24v-9M${k} 24v9M-24 ${k}h-9M24 ${k}h9`); }
  } else if (n === 2) { // field network
    p("M-26 16 0 -18 26 16Z");
    for (const [x, y] of [[-26, 16], [0, -18], [26, 16]]) svgEl("circle", { cx: x, cy: y, r: 6, class: "f" }, g);
    p("M-10 -30a14 14 0 0 1 20 0M-17 -38a24 24 0 0 1 34 0");
  } else if (n === 3) { // camera / NPU
    svgEl("rect", { x: -28, y: -18, width: 46, height: 36, rx: 7 }, g);
    svgEl("circle", { cx: -5, cy: 0, r: 10 }, g);
    svgEl("circle", { cx: -5, cy: 0, r: 4, class: "f" }, g);
    p("M18 -8 32 -16v32L18 8");
  } else if (n === 4) { // platform / twin blocks
    for (const [x, y, w, h] of [[-28, -26, 24, 22], [2, -26, 26, 14], [2, -6, 26, 32], [-28, 2, 24, 24]]) svgEl("rect", { x, y, width: w, height: h, rx: 3 }, g);
  } else if (n === 5) { // reasoning
    const L = [[-24, -16], [-24, 0], [-24, 16]], R = [[24, -9], [24, 9]];
    for (const a of L) for (const b of R) p(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);
    for (const [x, y] of [...L, ...R]) svgEl("circle", { cx: x, cy: y, r: 5, class: "f" }, g);
  } else { // a person
    svgEl("circle", { cx: 0, cy: -10, r: 9 }, g);
    p("M-20 22c0-14 9-20 20-20s20 6 20 20");
  }
}

function glyph(form, g) {
  g.textContent = "";
  const p = (d) => svgEl("path", { d }, g);
  if (form === "wave") p("M-15 0c3-9 6-9 8 0s5 9 8 0 5-9 8 0 4 7 6 3");
  else if (form === "bytes") {
    const bits = [1, 0, 1, 1, 0, 1, 0, 0];
    bits.forEach((b, i) => svgEl("rect", { x: -14 + (i % 4) * 7.5, y: -8 + Math.floor(i / 4) * 9, width: 5.5, height: 6.5, rx: 1.2, class: b ? "f" : "" }, g));
  } else if (form === "frame") {
    svgEl("rect", { x: -15, y: -11, width: 30, height: 22, rx: 3 }, g);
    svgEl("rect", { x: -6, y: -6, width: 11, height: 14, rx: 1.5, "stroke-dasharray": "2.5 2" }, g);
    svgEl("circle", { cx: -0.5, cy: -2.5, r: 2.2, class: "f" }, g);
  } else if (form === "rows") {
    svgEl("rect", { x: -15, y: -11, width: 30, height: 22, rx: 3 }, g);
    p("M-15 -3.5h30M-15 4h30M-4 -11v22");
  } else if (form === "tokens") {
    for (const [x, w] of [[-16, 9], [-5, 13], [10, 7]]) svgEl("rect", { x, y: -4, width: w, height: 8, rx: 4, class: "f" }, g);
  } else {
    svgEl("circle", { cx: 0, cy: 0, r: 11 }, g);
    p("M-5 0.5 -1 4.5 6 -4");
  }
}

function createStack(host, { ambient = false } = {}) {
  const compact = host.clientWidth < 460;
  const svg = svgEl("svg", { viewBox: `0 0 ${G.W} ${G.H}`, role: "img", "aria-hidden": "true", preserveAspectRatio: "xMidYMid meet" });
  host.textContent = "";
  host.appendChild(svg);
  if (ambient) svg.classList.add("ambient");

  const plates = [], labels = [];
  const gPlates = svgEl("g", {}, svg);
  const gParticles = svgEl("g", {}, svg);
  for (const L of LAYERS) {
    const y = plateY(L.n), w = 4 * G.h * ISO, h = G.h; // w = full width of the isometric rhombus
    const g = svgEl("g", { class: "plate", style: `--c:var(--${L.hue})` }, gPlates);
    const top = `M${G.cx} ${y - h} L${G.cx + w / 2} ${y} L${G.cx} ${y + h} L${G.cx - w / 2} ${y} Z`;
    svgEl("path", { class: "side", d: `M${G.cx - w / 2} ${y} L${G.cx} ${y + h} L${G.cx + w / 2} ${y} L${G.cx + w / 2} ${y + G.t} L${G.cx} ${y + h + G.t} L${G.cx - w / 2} ${y + G.t} Z` }, g);
    svgEl("path", { class: "top", d: top }, g);
    svgEl("path", { class: "rim", d: top }, g);
    const ic = svgEl("g", { class: "icon", transform: `matrix(${ISO * 0.86} ${0.5 * 0.86} ${-ISO * 0.86} ${0.5 * 0.86} ${G.cx} ${y})` }, g);
    icon(L.n, ic);
    plates.push(g);

    const lab = svgEl("g", { class: "lab", style: `--c:var(--${L.hue})`, "data-layer": L.n }, svg);
    const x0 = G.cx + w / 2;
    svgEl("line", { x1: x0 + 6, y1: y, x2: compact ? x0 + 30 : x0 + 30, y2: y }, lab);
    const tn = svgEl("text", { class: "n", x: x0 + 38, y: compact ? y + 7 : y - 6, style: compact ? "font-size:22px" : "" }, lab);
    tn.textContent = `L${L.n}`;
    if (!compact) { const tt = svgEl("text", { class: "t", x: x0 + 38, y: y + 14 }, lab); tt.textContent = L.name; }
    labels.push(lab);
  }

  // Ambient particles rising through the stack.
  if (ambient && !reduce) {
    for (let i = 0; i < 26; i++) {
      const L = LAYERS[i % 6];
      const c = svgEl("circle", { class: "particle", r: 1.6 + (i % 3) * 0.6, cx: G.cx + (((i * 37) % 120) - 60), cy: plateY(L.n) + 20, style: `--c:var(--${L.hue});--t:${4 + (i % 5)}s;--d:${(i * 0.37) % 5}s` }, gParticles);
      c.style.setProperty("fill", `var(--${L.hue})`);
    }
  }

  const beam = svgEl("line", { class: "beam", x1: G.cx, x2: G.cx, y1: 0, y2: 0, opacity: 0 }, svg);
  const gTrail = svgEl("g", { style: "transition:opacity .7s ease" }, svg);
  const trail = Array.from({ length: 7 }, (_, i) => svgEl("circle", { class: "trail", cx: G.cx, cy: 0, r: 5 - i * 0.55, opacity: (0.55 - i * 0.07).toFixed(2) }, gTrail));
  const hist = [];
  const pk = svgEl("g", { class: "packet" }, svg);
  svgEl("line", { x1: 0, y1: -8, x2: 0, y2: -26, stroke: "var(--c)", "stroke-width": 1.5, opacity: ".7" }, pk);
  svgEl("circle", { class: "glow", cx: 0, cy: -6, r: 15 }, pk);
  svgEl("circle", { class: "core", cx: 0, cy: -6, r: 5.5 }, pk);
  svgEl("rect", { class: "card", x: -84, y: -78, width: 168, height: 52, rx: 12 }, pk);
  const gl = svgEl("g", { class: "g", transform: "translate(-58 -52)" }, pk);
  const tk = svgEl("text", { class: "k", x: -32, y: -56 }, pk);
  const tl = svgEl("text", { x: -32, y: -39 }, pk);

  let sig = null, cur = 1, py = plateY(1), raf = 0, loop = 0;
  const place = (y, layer) => {
    pk.setAttribute("transform", `translate(${G.cx} ${y})`);
    beam.setAttribute("y2", y - 6);
    hist.push(y - 6); if (hist.length > 24) hist.shift();
    trail.forEach((c, i) => { const v = hist[Math.max(0, hist.length - 1 - (i + 1) * 3)]; if (v !== undefined) c.setAttribute("cy", v); });
  };
  const paint = (layer) => {
    const L = LAYERS[layer - 1];
    pk.style.setProperty("--c", `var(--${L.hue})`);
    gTrail.style.setProperty("--c", `var(--${L.hue})`);
    beam.setAttribute("stroke", `var(--${L.hue})`);
    glyph(L.form, gl);
    tk.textContent = FORM_NAME[L.form];
    tl.textContent = sig ? sig.tag : "";
  };
  const mark = (layer) => {
    const on = sig ? new Set(sig.hops.map((h) => h.layer)) : new Set(LAYERS.map((l) => l.n));
    plates.forEach((p, i) => {
      const n = i + 1;
      p.classList.toggle("on", n === layer);
      p.classList.toggle("passed", on.has(n) && n < layer);
      p.classList.toggle("skip", !on.has(n));
    });
    labels.forEach((l, i) => { l.classList.toggle("on", i + 1 === layer); l.classList.toggle("skip", !on.has(i + 1)); });
  };

  function go(layer, instant = false) {
    cancelAnimationFrame(raf);
    const from = py, to = plateY(layer), t0 = performance.now(), dur = instant || reduce ? 0 : 760;
    const prev = cur; cur = layer;
    mark(layer);
    if (!dur) { py = to; paint(layer); hist.length = 0; place(py); gTrail.style.opacity = 0; return; }
    let swapped = false;
    gTrail.style.opacity = 1;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      py = from + (to - from) * easeOut(k);
      if (!swapped && k > 0.45) { paint(layer); swapped = true; }
      place(py);
      if (k < 1) raf = requestAnimationFrame(step);
      else setTimeout(() => (gTrail.style.opacity = 0), 250);
    };
    if (prev === layer) paint(layer);
    raf = requestAnimationFrame(step);
  }

  function setSignal(s) {
    sig = s;
    const entry = s.hops[0].layer;
    beam.setAttribute("y1", plateY(entry) - 6);
    beam.setAttribute("opacity", ".75");
    py = plateY(entry); cur = entry; hist.length = 0;
    paint(entry); place(py); mark(entry); gTrail.style.opacity = 0;
  }

  function ambientRun(s) {
    clearTimeout(loop);
    setSignal(s);
    if (reduce) { go(s.hops[s.hops.length - 1].layer, true); return; }
    let i = 0;
    const tick = () => {
      i = (i + 1) % (s.hops.length + 1);
      if (i === s.hops.length) { loop = setTimeout(() => { setSignal(s); i = 0; loop = setTimeout(tick, 900); }, 1300); return; }
      go(s.hops[i].layer);
      loop = setTimeout(tick, 1500);
    };
    loop = setTimeout(tick, 1100);
  }

  labels.forEach((l) => l.addEventListener("click", () => host.dispatchEvent(new CustomEvent("layerpick", { detail: +l.dataset.layer }))));
  return { go, setSignal, ambientRun, get layer() { return cur; }, stop() { clearTimeout(loop); cancelAnimationFrame(raf); } };
}

/* ================================================================ hero */
const KPIS = [
  { v: "55", l: "projects across firmware, IoT, vision, twins and GenAI" },
  { v: "12+", l: "years, from embedded engineer to AI lead" },
  { v: "32", l: "camera streams on one edge AI card, in soak tests" },
  { v: "7", l: "live tenders run through TenderIQ by the bid team" },
];
const kpis = $("#kpis");
kpis.innerHTML = KPIS.map((k) => `<div class="kpi"><dt data-v="${esc(k.v)}">${esc(k.v)}</dt><dd>${esc(k.l)}</dd></div>`).join("");

function countUp(el) {
  const target = el.dataset.v;
  if (reduce) { el.textContent = target; return; }
  const parts = target.split(/(\d+(?:\.\d+)?)/);
  const t0 = performance.now(), dur = 1400;
  const step = (now) => {
    const k = easeOut(Math.min(1, (now - t0) / dur));
    el.textContent = parts.map((p, i) => {
      if (i % 2 === 0) return p;
      const dec = (p.split(".")[1] || "").length;
      return (parseFloat(p) * k).toFixed(dec);
    }).join("");
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------------------------------------------------------------- origami (liquid glass) */
// The glass object refolds for each section. If WebGL is missing, the flat SVG stacks below are used instead.
const ORI = origami({ docks: [
  { section: $(".hero"), shape: "crystal", el: ".hero-stage", fill: 0.62, rx: 0.35, spin: 0.16, sway: 0 },
  { section: $("#signals"), shape: "stack", el: "#stage-stack", fx: 0.36, fill: 0.6, rx: 0.52, ry: 0.78, sway: 0.1,
    mobile: { el: "#stage-stack", fx: 0.5, fill: 0.78 } },
  { section: $("#atlas"), shape: "terraces", el: "#atlas", fx: 0.86, fy: 0.07, fill: 0.2, rx: 0.5, ry: 0.62, opacity: 0.95,
    mobile: { el: "#atlas", fx: 0.82, fy: 0.035, fill: 0.34, opacity: 0.35 } },
  { section: $("#career"), shape: "ribbon", el: "#career", fx: 0.84, fy: 0.12, fill: 0.32, rx: 1.05, ry: -0.35, rz: 0.25, sway: 0.15,
    mobile: { el: "#career", fx: 0.82, fy: 0.05, fill: 0.4, opacity: 0.35 } },
  { section: $("#research"), shape: "paper", el: "#research", fx: 0.84, fy: 0.16, fill: 0.36, rx: 0.42, ry: -0.35, sway: 0.12,
    mobile: { el: "#research", fx: 0.82, fy: 0.08, fill: 0.5, opacity: 0.35 } },
  { section: $("#contact"), shape: "plane", el: ".contact-card", fx: 0.5, fy: -0.38, fill: 0.62, rx: 0.9, ry: 0.55, rz: -0.25, sway: 0.25 },
] });
if (ORI) root.classList.add("has-origami");

// A slim label rail beside the glass stack, in place of the SVG labels.
let rail = null;
if (ORI) {
  rail = document.createElement("ol");
  rail.className = "rail";
  rail.innerHTML = LAYERS.slice().reverse().map((L) => `<li data-layer="${L.n}" style="--c:var(--${L.hue})"><b>L${L.n}</b> ${esc(L.name)}</li>`).join("");
  $("#stage-stack").after(rail);
  rail.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) $("#stage-stack").dispatchEvent(new CustomEvent("layerpick", { detail: +li.dataset.layer })); });
}
function makeStack(host, opts) {
  if (!ORI) return createStack(host, opts);
  let skip = [];
  const paintRail = (layer) => rail && rail.querySelectorAll("li").forEach((li) => {
    const n = +li.dataset.layer; li.classList.toggle("on", n === layer); li.classList.toggle("skip", skip.includes(n));
  });
  return {
    go(layer) { ORI.setLayer(layer, skip); paintRail(layer); },
    setSignal(s) { skip = LAYERS.filter((L) => !s.hops.some((h) => h.layer === L.n)).map((L) => L.n); ORI.setLayer(s.hops[0].layer, skip); paintRail(s.hops[0].layer); },
    ambientRun() {}, stop() {},
  };
}

const heroStack = ORI ? makeStack(null) : createStack($("#hero-stack"), { ambient: true });
let heroSignal = SIGNALS[0];
heroStack.ambientRun(heroSignal);

const heroChips = $("#hero-chips");
heroChips.innerHTML = SIGNALS.map((s) => {
  const c = LAYERS[s.hops[0].layer - 1].hue;
  return `<button class="chip" type="button" data-id="${s.id}" style="--c:var(--${c})" aria-pressed="false"><i></i>${esc(s.label)}</button>`;
}).join("");
heroChips.addEventListener("click", (e) => {
  const b = e.target.closest(".chip"); if (!b) return;
  selectSignal(b.dataset.id, true);
});
heroChips.addEventListener("pointerover", (e) => {
  const b = e.target.closest(".chip"); if (!b) return;
  const s = SIGNALS.find((x) => x.id === b.dataset.id);
  if (s && s !== heroSignal) { heroSignal = s; heroStack.ambientRun(s); }
});

/* ================================================================ journey */
const chips = $("#chips"), hopsEl = $("#hops"), caption = $("#stage-caption"), intro = $("#signal-intro");
chips.innerHTML = SIGNALS.map((s, i) => {
  const c = LAYERS[s.hops[0].layer - 1].hue;
  return `<button class="chip" role="tab" type="button" id="tab-${s.id}" data-id="${s.id}" style="--c:var(--${c})" aria-selected="false" aria-controls="hops" title="${esc(s.label)} (key ${i + 1})"><i></i>${esc(s.short)}</button>`;
}).join("");
chips.addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) selectSignal(b.dataset.id, false); });

const stageHost = $("#stage-stack");
let stage = makeStack(stageHost);
stageHost.addEventListener("layerpick", (e) => {
  const el = hopsEl.querySelector(`.hop[data-layer="${e.detail}"]`);
  if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
});

let current = null, activeHop = -1;
const plus = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>`;

function hopHTML(s, h, i) {
  const L = LAYERS[h.layer - 1];
  const metrics = h.metrics.map((m, j) => `
    <div class="metric">
      <span class="v">${esc(m.v)}</span><span class="l">${esc(m.l)}</span>
      <button class="how-btn" type="button" aria-expanded="false" aria-controls="how-${s.id}-${i}-${j}">${plus}How it was measured</button>
      <p class="how" id="how-${s.id}-${i}-${j}">${esc(m.how)}</p>
    </div>`).join("");
  const link = h.link ? `<a class="go" href="${h.link.href}">${esc(h.link.text)} →</a>` : "";
  return `<li class="hop" data-i="${i}" data-layer="${h.layer}" style="--c:var(--${L.hue})">
    <p class="layer">L${L.n} · ${esc(L.name)}</p>
    <h3>${esc(h.title)}</h3>
    <p class="proj"><b>${esc(h.project)}</b> · ${esc(h.org)}</p>
    <p class="body">${esc(h.body)}</p>
    ${metrics ? `<div class="metrics">${metrics}</div>` : ""}
    <div class="tags">${h.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
    ${link}
  </li>`;
}

hopsEl.addEventListener("click", (e) => {
  const b = e.target.closest(".how-btn"); if (!b) return;
  const open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", String(open));
  document.getElementById(b.getAttribute("aria-controls")).classList.toggle("open", open);
});

const hopObserver = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) setActive(+en.target.dataset.i);
}, { rootMargin: "-42% 0px -42% 0px" });

function setActive(i) {
  if (!current || i === activeHop) return;
  activeHop = i;
  const h = current.hops[i], L = LAYERS[h.layer - 1];
  hopsEl.querySelectorAll(".hop").forEach((el) => el.classList.toggle("on", +el.dataset.i === i));
  stage.go(h.layer);
  caption.style.setProperty("--c", `var(--${L.hue})`);
  caption.innerHTML = `<b>L${L.n} · ${esc(L.name.toUpperCase())}</b><span class="cb"><br>${esc(L.blurb)}</span>`;
}

function selectSignal(id, scroll, keepHash = false) {
  const s = SIGNALS.find((x) => x.id === id) || SIGNALS[0];
  chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-selected", String(c.dataset.id === s.id)));
  heroChips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.id === s.id)));
  if (current === s) { if (scroll) $("#signals").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); return; }
  current = s; activeHop = -1;
  intro.textContent = s.intro;
  if (!keepHash) history.replaceState(null, "", `#signal-${s.id}`);
  hopObserver.disconnect();
  hopsEl.classList.add("swap");
  const build = () => {
    hopsEl.innerHTML = s.hops.map((h, i) => hopHTML(s, h, i)).join("");
    stage.setSignal(s);
    setActive(0);
    requestAnimationFrame(() => {
      hopsEl.classList.remove("swap");
      hopsEl.querySelectorAll(".hop").forEach((el) => hopObserver.observe(el));
    });
  };
  if (reduce || !hopsEl.children.length) build(); else setTimeout(build, 260);
  if (scroll) $("#signals").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

/* Re-draw stacks if the layout switches between wide and compact labels. */
let lastCompact = stageHost.clientWidth < 460;
addEventListener("resize", () => {
  const c = stageHost.clientWidth < 460;
  if (c !== lastCompact && !ORI) {
    lastCompact = c; stage.stop(); stage = createStack(stageHost);
    if (current) { stage.setSignal(current); if (activeHop >= 0) stage.go(current.hops[activeHop].layer, true); }
  }
});

/* ================================================================ career */
function career() {
  const W = 1200, H = 420, X0 = 210, X1 = 1180, T = 30, B = 50;
  const bandH = (H - T - B) / 6;
  const x = (yr) => X0 + ((yr - 2014) / (2027 - 2014)) * (X1 - X0);
  const yTop = (n) => T + (6 - n) * bandH;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Roles from 2014 to 2026, rising from firmware to AI reasoning and decisions" });
  const defs = svgEl("defs", {}, svg);
  LAYERS.forEach((L, i) => {
    svgEl("rect", { class: `cc-band ${i % 2 ? "alt" : ""}`, x: X0 - 10, y: yTop(L.n), width: X1 - X0 + 20, height: bandH }, svg);
    const tn = svgEl("text", { class: "cc-ln", x: 8, y: yTop(L.n) + bandH / 2 - 4 }, svg); tn.textContent = `L${L.n}`;
    const tt = svgEl("text", { class: "cc-lname", x: 8, y: yTop(L.n) + bandH / 2 + 13 }, svg); tt.textContent = L.name;
  });
  for (let yr = 2014; yr <= 2026; yr += 2) {
    svgEl("line", { class: "cc-grid", x1: x(yr), x2: x(yr), y1: T, y2: H - B }, svg);
    const t = svgEl("text", { class: "cc-year", x: x(yr), y: H - B + 22, "text-anchor": "middle" }, svg); t.textContent = yr;
  }
  const pts = [];
  const groups = CAREER.map((r, i) => {
    const gid = `cg${i}`;
    const lg = svgEl("linearGradient", { id: gid, x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
    svgEl("stop", { offset: 0, style: `stop-color:var(--${LAYERS[r.lo - 1].hue})` }, lg);
    svgEl("stop", { offset: 1, style: `stop-color:var(--${LAYERS[r.hi - 1].hue})` }, lg);
    const g = svgEl("g", { class: "cc-role", tabindex: 0, role: "button", "aria-label": `${r.title}, ${r.org}, ${r.dates}`, "data-i": i }, svg);
    const rx = x(r.from), rw = Math.max(18, x(r.to) - x(r.from) - 6), ry = yTop(r.hi) + 6, rh = yTop(r.lo) + bandH - 6 - ry;
    svgEl("rect", { x: rx, y: ry, width: rw, height: rh, rx: 10, fill: `url(#${gid})`, "fill-opacity": ".28", stroke: `url(#${gid})` }, g);
    const narrow = rw < 120;
    const t1 = svgEl("text", { x: narrow ? rx + rw : rx + 12, y: narrow ? ry - 22 : ry + 22, "text-anchor": narrow ? "end" : "start" }, g); t1.textContent = r.title;
    const t2 = svgEl("text", { class: "o", x: narrow ? rx + rw : rx + 12, y: narrow ? ry - 7 : ry + 39, "text-anchor": narrow ? "end" : "start" }, g); t2.textContent = r.org.split(" / ")[0];
    pts.push([rx + rw / 2, ry]);
    return g;
  });
  svgEl("path", { class: "cc-path", stroke: "var(--brand)", d: "M" + pts.map((p) => p.join(" ")).join(" L") }, svg);
  $("#career-chart").appendChild(svg);

  $("#career-roles").innerHTML = CAREER.map((r, i) => `
    <article class="role-card" data-i="${i}" style="--c:var(--${LAYERS[r.hi - 1].hue})" tabindex="0">
      <p class="d">${esc(r.dates)}</p><h3>${esc(r.title)}</h3><p class="o">${esc(r.org)}, ${esc(r.place)}</p>
      <ul>${r.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    </article>`).join("");

  const pick = (i) => {
    groups.forEach((g, j) => g.classList.toggle("on", j === i));
    document.querySelectorAll(".role-card").forEach((c) => c.classList.toggle("on", +c.dataset.i === i));
  };
  const onPick = (e) => { const el = e.target.closest("[data-i]"); if (el) pick(+el.dataset.i); };
  svg.addEventListener("click", onPick);
  svg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(e); } });
  $("#career-roles").addEventListener("click", onPick);
  $("#career-roles").addEventListener("focusin", onPick);
  svg.addEventListener("focusin", onPick);
  pick(CAREER.length - 1);

  const PROTO = [
    ["protocol", "BACnet"], ["protocol", "Modbus RTU/TCP"], ["protocol", "OPC UA"], ["protocol", "Profibus"], ["protocol", "MQTT"],
    ["protocol", "LoRaWAN"], ["protocol", "RS-485"], ["protocol", "RTSP"], ["protocol", "WebRTC"], ["standard", "IEC 61131-3"],
    ["system", "Lenel"], ["system", "Pelco"], ["system", "Allen-Bradley"], ["system", "Emerson BMS"], ["system", "Delta PDU"],
    ["system", "Cumulocity"], ["system", "ThingsBoard"], ["system", "Azure IoT"], ["system", "Keycloak"], ["system", "WSO2"],
  ];
  const group = (title, kinds) => `<p class="eyebrow small">${title}</p><ul>${PROTO.filter(([k]) => kinds.includes(k)).map(([, v]) => `<li>${esc(v)}</li>`).join("")}</ul>`;
  $("#protocols").innerHTML = group("Protocols and standards", ["protocol", "standard"]) + group("Systems and platforms", ["system"]);
}
career();

/* ================================================================ research + work */
$("#paper").innerHTML = `
  <p class="venue">${esc(PAPER.venue)}</p>
  <h3>${esc(PAPER.title)}</h3>
  <p class="au">${esc(PAPER.authors)}</p>
  <p class="s">${esc(PAPER.summary)}</p>
  <a class="doi" href="${PAPER.href}">doi:${esc(PAPER.doi)} →</a>`;
$("#patents").innerHTML = PATENTS.map((p) => `<li>${esc(p)}</li>`).join("");
$("#awards").innerHTML = AWARDS.map((p) => `<li>${esc(p)}</li>`).join("");
atlas(document.getElementById("atlas"));

/* ================================================================ reveal + nav */
const revealObs = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) {
    en.target.classList.add("in");
    en.target.querySelectorAll?.("[data-v]").forEach(countUp);
    revealObs.unobserve(en.target);
  }
}, { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

const navLinks = [...document.querySelectorAll(".nav nav a")];
const secObs = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => secObs.observe(s));

/* ================================================================ hero motion */
// Headline: words rise out of their own masks, one after another.
(function words() {
  const h = $("#hero-title");
  const walk = (node) => {
    for (const ch of [...node.childNodes]) {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((w) => {
          if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
          const o = document.createElement("span"); o.className = "w";
          const i = document.createElement("span"); i.textContent = w; o.appendChild(i); frag.appendChild(o);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1 && ch.tagName !== "BR") walk(ch);
    }
  };
  walk(h);
  h.querySelectorAll(".w > span").forEach((s, i) => s.style.setProperty("--wd", `${0.12 + i * 0.09}s`));
  requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add("words-in")));
})();

// The stack leans toward the cursor.
(function tilt() {
  const hero = $(".hero"), stageEl = $(".hero-stage");
  if (reduce || !matchMedia("(pointer:fine)").matches) return;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    stageEl.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    stageEl.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
  });
  hero.addEventListener("pointerleave", () => { stageEl.style.setProperty("--ry", "0deg"); stageEl.style.setProperty("--rx", "0deg"); });
})();

// A quiet signal network behind the hero: nodes drift, links light when near, pulses travel along links.
(function net() {
  const cv = $("#hero-net"); if (!cv || reduce) return;
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, nodes = [], pulses = [], run = false, raf = 0, lastT = 0;
  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (W * H) / 16000));
    nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18 }));
  };
  const draw = (t) => {
    if (t - lastT < 33) { if (run) raf = requestAnimationFrame(draw); return; } // ~30 fps is plenty
    lastT = t;
    const line = css("--line2"), brand = css("--brand"), blue = css("--blue");
    ctx.clearRect(0, 0, W, H);
    for (const p of nodes) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 140) {
        ctx.globalAlpha = (1 - d / 140) * 0.55; ctx.strokeStyle = line;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (pulses.length < 6 && Math.random() < 0.0006) pulses.push({ a, b, k: 0 });
      }
    }
    ctx.globalAlpha = 0.8; ctx.fillStyle = line;
    for (const p of nodes) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill(); }
    pulses = pulses.filter((q) => (q.k += 0.02) < 1);
    for (const q of pulses) {
      const x = q.a.x + (q.b.x - q.a.x) * q.k, y = q.a.y + (q.b.y - q.a.y) * q.k;
      ctx.globalAlpha = Math.sin(q.k * Math.PI); ctx.fillStyle = q.k < 0.5 ? brand : blue;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (run) raf = requestAnimationFrame(draw);
  };
  size(); addEventListener("resize", size);
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !run) { run = true; raf = requestAnimationFrame(draw); }
    else if (!e.isIntersecting) { run = false; cancelAnimationFrame(raf); }
  })).observe(cv);
})();

// Career bars grow in when the chart arrives.
new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }), { threshold: 0.3 })
  .observe($("#career-chart"));

/* ================================================================ start */
const fromHash = (location.hash.match(/^#signal-(\w+)/) || [])[1];
selectSignal(fromHash && SIGNALS.some((s) => s.id === fromHash) ? fromHash : "camera", false, true);
if (fromHash) requestAnimationFrame(() => $("#signals").scrollIntoView());
addEventListener("hashchange", () => {
  const id = (location.hash.match(/^#signal-(\w+)/) || [])[1];
  if (id && SIGNALS.some((s) => s.id === id)) selectSignal(id, true, true);
});
