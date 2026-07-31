"use client";

import * as THREE from "three";
import type { Patent, Project, Skill } from "./data";

/**
 * Canvas-generated textures — keeps the whole site self-contained
 * (no external images/models/fonts fetched at runtime by the scene).
 * All functions must only be called client-side.
 */

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext("2d")! };
}

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const DISPLAY_FONT = "'Space Grotesk', 'Arial', sans-serif";
const MONO_FONT = "'JetBrains Mono', 'Menlo', monospace";

/* ------------------------------------------------------------------ */

/** Big glowing label like the "ABOUT ME" floating over the planet. */
export function makeTextTexture(
  text: string,
  opts: {
    size?: number;
    color?: string;
    letterSpacing?: number;
    glow?: string;
  } = {}
): { texture: THREE.CanvasTexture; aspect: number } {
  const size = opts.size ?? 160;
  const color = opts.color ?? "#ffffff";
  const glow = opts.glow ?? "rgba(124,200,255,0.9)";
  const ls = opts.letterSpacing ?? 0.12;

  const probe = makeCanvas(8, 8).ctx;
  probe.font = `700 ${size}px ${DISPLAY_FONT}`;
  const spaced = text.split("").join(" "); // hair-spaces for tracking
  const w = probe.measureText(spaced).width * (1 + ls) + size * 2;
  const h = size * 2.2;

  const { canvas, ctx } = makeCanvas(Math.ceil(w), Math.ceil(h));
  ctx.font = `700 ${size}px ${DISPLAY_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = glow;
  ctx.shadowBlur = size * 0.14;
  ctx.fillStyle = color;
  ctx.fillText(spaced, canvas.width / 2, canvas.height / 2);
  ctx.shadowBlur = size * 0.05;
  ctx.fillText(spaced, canvas.width / 2, canvas.height / 2);

  return { texture: toTexture(canvas), aspect: canvas.width / canvas.height };
}

/* ------------------------------------------------------------------ */

/** Soft radial glow sprite (nebula puffs, sun halo, engine glow). */
export function makeGlowTexture(
  inner: string,
  outer = "rgba(0,0,0,0)",
  size = 256
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(size, size);
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, inner);
  g.addColorStop(0.4, inner.replace(/[\d.]+\)$/, "0.35)"));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return toTexture(canvas);
}

/* ------------------------------------------------------------------ */

/**
 * Orbiting project card — a clean, minimal HUD panel: meta line, big
 * title, tagline, tech tags, and a thin brand-color accent. Matches the
 * skill-module styling so the whole scene reads as one system.
 */
export function makeProjectCardTexture(project: Project): THREE.CanvasTexture {
  // Coarse pointers have no hover, so the wording has to match the gesture.
  const openVerb =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches
      ? "TAP"
      : "CLICK";

  // Drawn in 640x400 logical space at 2x physical resolution so titles
  // stay crisp when the cards are viewed from orbit distance.
  const W = 640;
  const H = 400;
  const { canvas, ctx } = makeCanvas(W * 2, H * 2);
  ctx.scale(2, 2);

  // Panel — near-opaque so it never fights the ring glow behind it
  ctx.beginPath();
  ctx.roundRect(5, 5, W - 10, H - 10, 26);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "rgba(16,22,44,0.97)");
  bg.addColorStop(1, "rgba(7,10,22,0.97)");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = "rgba(154,220,255,0.55)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Brand accent — a slim gradient bar along the top edge
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(5, 5, W - 10, H - 10, 26);
  ctx.clip();
  const accent = ctx.createLinearGradient(0, 0, W, 0);
  accent.addColorStop(0, project.colorA);
  accent.addColorStop(1, project.colorB);
  ctx.fillStyle = accent;
  ctx.fillRect(5, 5, W - 10, 10);
  ctx.restore();

  // Corner accent
  ctx.strokeStyle = "#7df9ff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(5, 56);
  ctx.lineTo(5, 40);
  ctx.quadraticCurveTo(5, 17, 28, 17);
  ctx.stroke();

  // Meta line
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(154,220,255,0.9)";
  ctx.font = `500 20px ${MONO_FONT}`;
  ctx.fillText(project.meta.toUpperCase(), 40, 76);

  // Featured star, top-right
  if (project.featured) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffd166";
    ctx.font = `600 22px ${MONO_FONT}`;
    ctx.fillText("★ FEATURED", W - 40, 76);
    ctx.textAlign = "left";
  }

  // Title — the hero of the card, up to two lines
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(76,201,240,0.3)";
  ctx.shadowBlur = 8;
  ctx.font = `700 54px ${DISPLAY_FONT}`;
  wrapText(ctx, project.title, 40, 156, W - 90, 62);
  ctx.shadowBlur = 0;

  // Tagline
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = `400 26px ${DISPLAY_FONT}`;
  wrapText(ctx, project.tagline, 40, 268, W - 90, 34);

  // Tech tags — simple mono row in brand color
  const tagGrad = ctx.createLinearGradient(0, 0, W, 0);
  tagGrad.addColorStop(0, project.colorB);
  tagGrad.addColorStop(1, "#7df9ff");
  ctx.fillStyle = tagGrad;
  ctx.font = `600 21px ${MONO_FONT}`;
  wrapText(ctx, project.tags.join(" · ").toUpperCase(), 40, 336, W - 90, 30);

  // Open affordance, bottom-right. The section heading says the cards are
  // interactive, but a visitor looking at a single card in orbit has no way to
  // know that — and on touch there is no hover state to discover it with. So
  // every card carries the invitation itself.
  const chipW = 132;
  const chipH = 32;
  const chipX = W - 40 - chipW;
  const chipY = H - 40 - chipH;
  ctx.beginPath();
  ctx.roundRect(chipX, chipY, chipW, chipH, chipH / 2);
  ctx.fillStyle = "rgba(125,249,255,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(125,249,255,0.75)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#7df9ff";
  ctx.font = `700 16px ${MONO_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${openVerb} TO OPEN`, chipX + chipW / 2, chipY + chipH / 2 + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  return toTexture(canvas);
}

/* ------------------------------------------------------------------ */

/** Holographic skill module — bold, high-contrast, readable at distance. */
export function makeSkillCardTexture(skill: Skill): THREE.CanvasTexture {
  // 512x288 logical space at 2x physical resolution
  const W = 512;
  const H = 288;
  const { canvas, ctx } = makeCanvas(W * 2, H * 2);
  ctx.scale(2, 2);

  // Panel — near-opaque so text never fights the starfield behind it
  ctx.beginPath();
  ctx.roundRect(5, 5, W - 10, H - 10, 22);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "rgba(16,22,44,0.97)");
  bg.addColorStop(1, "rgba(7,10,22,0.97)");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = "rgba(154,220,255,0.8)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Corner accents
  ctx.strokeStyle = "#7df9ff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(5, 44);
  ctx.lineTo(5, 28);
  ctx.quadraticCurveTo(5, 5, 28, 5);
  ctx.lineTo(44, 5);
  ctx.stroke();

  // Module ring with the HUD number inside
  const cx = W - 88;
  const cy = 84;
  const R = 46;
  ctx.lineWidth = 9;
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  const grad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  grad.addColorStop(0, "#4cc9f0");
  grad.addColorStop(1, "#a78bfa");
  ctx.strokeStyle = grad;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(76,201,240,0.7)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, Math.PI * 1.32);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 32px ${DISPLAY_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(skill.num, cx, cy + 2);

  // Name — big and bold, up to two lines
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(76,201,240,0.35)";
  ctx.shadowBlur = 6;
  ctx.font = `700 52px ${DISPLAY_FONT}`;
  wrapText(ctx, skill.name, 36, 106, W - 190, 58);
  ctx.shadowBlur = 0;

  // Items — bright cyan, large
  ctx.fillStyle = "#7df9ff";
  ctx.font = `600 26px ${MONO_FONT}`;
  wrapText(ctx, skill.items.toUpperCase(), 36, 216, W - 80, 36);

  return toTexture(canvas);
}

/* ------------------------------------------------------------------ */

/**
 * Patent plaque — a tall, engraved slab face for the monoliths in the
 * patent belt. Deliberately gold/amber rather than the cyan used by the
 * skill and project cards: the belt should read as a different class of
 * object, not another card lane.
 */
export function makePatentPlaqueTexture(patent: Patent): THREE.CanvasTexture {
  // 300x480 logical space at 2x physical resolution.
  //
  // A monolith occupies roughly a fifth of the screen height, so anything set
  // at body-copy proportions is illegible — this is deliberately reduced to a
  // huge numeral and two or three words. The panel carries the real text.
  const W = 300;
  const H = 480;
  const { canvas, ctx } = makeCanvas(W * 2, H * 2);
  ctx.scale(2, 2);

  // Slab face
  ctx.beginPath();
  ctx.roundRect(4, 4, W - 8, H - 8, 14);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "rgba(26,20,12,0.97)");
  bg.addColorStop(1, "rgba(8,7,10,0.98)");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = "rgba(212,168,87,0.75)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Engraved inner rule
  ctx.strokeStyle = "rgba(212,168,87,0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(16, 16, W - 32, H - 32, 8);
  ctx.stroke();

  // Header
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(212,168,87,0.95)";
  ctx.font = `600 22px ${MONO_FONT}`;
  ctx.fillText("PATENT", W / 2, 62);

  // Divider
  ctx.strokeStyle = "rgba(212,168,87,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 84);
  ctx.lineTo(W - 40, 84);
  ctx.stroke();

  // The numeral is the plaque. It stays legible at any size a monolith
  // realistically occupies on screen, which the title never could.
  ctx.fillStyle = "#f0c674";
  ctx.shadowColor = "rgba(240,198,116,0.55)";
  ctx.shadowBlur = 22;
  ctx.font = `700 150px ${DISPLAY_FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText(patent.mark, W / 2, 200);
  ctx.shadowBlur = 0;
  ctx.textBaseline = "alphabetic";

  // Two or three words, big
  ctx.fillStyle = "#fdf6e8";
  ctx.shadowColor = "rgba(240,198,116,0.3)";
  ctx.shadowBlur = 8;
  ctx.font = `700 44px ${DISPLAY_FONT}`;
  wrapTextCentered(ctx, patent.short, W / 2, 322, W - 56, 50);
  ctx.shadowBlur = 0;

  // Status pill, centred at the foot
  const pillW = 116;
  ctx.beginPath();
  ctx.roundRect((W - pillW) / 2, H - 78, pillW, 36, 18);
  ctx.fillStyle = "rgba(212,168,87,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(212,168,87,0.6)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#f0c674";
  ctx.font = `600 19px ${MONO_FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText(patent.status.toUpperCase(), W / 2, H - 59);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  return toTexture(canvas);
}

/** Centre-aligned word wrap. `ctx.textAlign` must already be "center". */
function wrapTextCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  maxW: number,
  lineH: number
) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lineH));
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number
) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}
