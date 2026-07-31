import * as THREE from "three";
const { sampleCamera, SECTIONS } = await import("../src/lib/journey.ts");

const PHONE = 0.462;
const pos = new THREE.Vector3(), tgt = new THREE.Vector3();

/** Camera basis at a raw progress. */
function basis(raw: number) {
  const fov = sampleCamera(raw, pos, tgt);
  const fwd = tgt.clone().sub(pos).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0,1,0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  return { p: pos.clone(), fwd, right, up, fov };
}

/** World point that lands at (ndcX, ndcY) at `dist` in front, for a given aspect. */
function place(raw: number, ndcX: number, ndcY: number, dist: number, aspect = PHONE) {
  const b = basis(raw);
  const halfV = dist * Math.tan(THREE.MathUtils.degToRad(b.fov) / 2);
  const halfH = halfV * aspect;
  return b.p.clone()
    .addScaledVector(b.fwd, dist)
    .addScaledVector(b.right, ndcX * halfH)
    .addScaledVector(b.up, ndcY * halfV);
}

const sk = SECTIONS.find(s => s.id === "skills")!;
const pt = SECTIONS.find(s => s.id === "patents")!;
const at = (s: typeof sk, f: number) => s.hold[0] + f * (s.hold[1] - s.hold[0]);

// --- SKILL CARDS: each centred at its own moment in the hold ---------------
const CARD_TARGETS: [number, number][] = [
  [-0.30,  0.18], [0.32, -0.10], [-0.32, 0.06],
  [ 0.30,  0.22], [-0.28, -0.14], [0.32, 0.10],
];
console.log("SKILL CARD LAYOUT  (solved for phone aspect, dist 13)");
CARD_TARGETS.forEach(([nx, ny], i) => {
  // card i should be framed slightly before its slot so it's already visible
  const f = (i + 0.35) / CARD_TARGETS.length;
  const w = place(at(sk, f), nx, ny, 13);
  console.log(`  { x: ${w.x.toFixed(1)}, y: ${w.y.toFixed(1)}, z: ${w.z.toFixed(1)} },  // ${String(i+1).padStart(2,"0")}  holdFrac ${f.toFixed(2)}`);
});

// --- PATENT MONOLITHS: a corridor of slabs, not a ring --------------------
const SLAB_TARGETS: [number, number, number][] = [
  [-0.34, 0.26, 11], [0.36, 0.42, 14.5], [-0.32, 0.12, 18], [0.34, 0.30, 22],
];
console.log("\nPATENT SLAB LAYOUT  (solved at mid-hold, phone aspect)");
const mid = at(pt, 0.45);
SLAB_TARGETS.forEach(([nx, ny, d], i) => {
  const w = place(mid, nx, ny, d);
  console.log(`  { x: ${w.x.toFixed(1)}, y: ${w.y.toFixed(1)}, z: ${w.z.toFixed(1)} },  // ${["I","II","III","IV"][i]}  dist ${d}`);
});
