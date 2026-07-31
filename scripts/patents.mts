import { SECTIONS, placeInView, ndcExtent } from "../src/lib/journey.ts";

// Mirrors PatentBelt.tsx
const LANDSCAPE: [number, number, number][] = [[0.30,-0.34,15],[0.62,0.16,18],[0.30,0.40,22],[0.66,-0.22,26]];
const PORTRAIT:  [number, number, number][] = [[-0.38,0.14,15],[0.40,0.18,18],[-0.32,0.56,22],[0.34,0.60,26]];
const PLAQUE_W = 1.63, PLAQUE_H = 2.6;
const MARK = ["I","II","III","IV"];

const pt = SECTIONS.find(s => s.id === "patents")!;
const mid = pt.hold[0] + (pt.hold[1] - pt.hold[0]) * 0.45;

let problems = 0;
for (const [label, aspect, targets, topSafe, botSafe, panelRight] of [
  ["DESKTOP 1440x900", 1.6,   LANDSCAPE, 0.80, -1.0, -0.10],  // panel occupies x < -0.10
  ["PHONE   375x812",  0.462, PORTRAIT,  0.72, -0.10, -1.0],  // sheet occupies y < -0.10
] as const) {
  console.log(`\n===== ${label} =====`);
  const boxes = targets.map(([nx, ny, d], i) => {
    // resolve exactly as the component does, then re-derive on-screen extent
    placeInView(mid, nx, ny, d, aspect);
    const { hw, hh } = ndcExtent(mid, PLAQUE_W, PLAQUE_H, d, aspect);
    return { i, nx, ny, d, hw, hh,
             x0: nx - hw, x1: nx + hw, y0: ny - hh, y1: ny + hh };
  });

  for (const b of boxes) {
    const issues: string[] = [];
    if (b.x0 < -1 || b.x1 > 1 || b.y0 < -1 || b.y1 > 1) issues.push("OFF-FRAME");
    if (b.y1 > topSafe) issues.push("UNDER BANNER");
    if (b.y0 < botSafe) issues.push("BEHIND SHEET");
    if (b.x0 < panelRight) issues.push("BEHIND PANEL");
    const pctH = (b.hh * 100).toFixed(0), pctW = (b.hw * 100).toFixed(0);
    if (b.hh > 0.32) issues.push("TOO BIG");
    problems += issues.length;
    console.log(`  ${MARK[b.i].padEnd(4)} x[${b.x0.toFixed(2)},${b.x1.toFixed(2)}] y[${b.y0.toFixed(2)},${b.y1.toFixed(2)}]  ${pctW}%w ${pctH}%h  ${issues.join(" ") || "ok"}`);
  }
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) {
        console.log(`  OVERLAP: ${MARK[a.i]} ∩ ${MARK[b.i]}`); problems++;
      }
    }
}
console.log(`\n${problems === 0 ? "PASS — all four framed, sized and non-overlapping" : "FAIL — " + problems + " problems"}`);
