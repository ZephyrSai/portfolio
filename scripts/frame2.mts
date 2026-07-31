import * as THREE from "three";
const { sampleCamera, SECTIONS, PATENT_FIELD } = await import("../src/lib/journey.ts");

const CARDS = [
  { n: "01 IoT & Connectivity", x: 6.6, y: -0.6, z: -120.4 },
  { n: "02 Embedded",           x: 8.9, y: -2.7, z: -127.2 },
  { n: "03 Edge AI & Vision",   x: 7.4, y: -1.8, z: -134.0 },
  { n: "04 GenAI & Agents",     x: 9.0, y: -0.9, z: -139.1 },
  { n: "05 Twins & SCADA",      x: 7.0, y: -3.0, z: -143.9 },
  { n: "06 Sustainability",     x: 8.3, y: -1.1, z: -147.7 },
];
const SLABS: [number,number,number][] = [[0.8,1.6,6.1],[1.9,3.1,2.3],[-1.1,1.4,-0.7],[0.7,3.5,-5.1]];
const ss = THREE.MathUtils.smoothstep;
const cardAlpha = (dz: number) => ss(dz, -26, -17) * (1 - ss(dz, -13, -7));

const pos = new THREE.Vector3(), tgt = new THREE.Vector3();
function cam(raw: number, aspect: number) {
  const fov = sampleCamera(raw, pos, tgt);
  const c = new THREE.PerspectiveCamera(fov, aspect, 0.1, 400);
  c.position.copy(pos); c.lookAt(tgt); c.updateMatrixWorld(true); c.updateProjectionMatrix();
  return c;
}
const proj = (c: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const v = p.clone().project(c);
  return { x: v.x, y: v.y, behind: p.clone().applyMatrix4(c.matrixWorldInverse).z > 0 };
};

let problems = 0;
for (const [label, aspect, topSafe] of [["DESKTOP", 1.6, 0.80], ["PHONE", 0.462, 0.72]] as const) {
  const sk = SECTIONS.find(s => s.id === "skills")!;
  console.log(`\n===== ${label}: visible skill cards through the corridor =====`);
  for (let i = 0; i <= 8; i++) {
    const f = i / 8;
    const raw = sk.hold[0] + f * (sk.hold[1] - sk.hold[0]);
    const c = cam(raw, aspect);
    const shown = CARDS.map(cd => {
      const a = cardAlpha(cd.z - pos.z);
      const r = proj(c, new THREE.Vector3(cd.x, cd.y, cd.z));
      return { cd, a, r };
    }).filter(v => v.a > 0.05);
    const desc = shown.map(v => {
      const bad = v.r.behind || Math.abs(v.r.x) > 1 || Math.abs(v.r.y) > 1 || v.r.y > topSafe;
      if (bad) problems++;
      return `${v.cd.n.slice(0,2)}@(${v.r.x.toFixed(2)},${v.r.y.toFixed(2)})α${v.a.toFixed(2)}${bad ? " <<BAD" : ""}`;
    });
    console.log(` ${(f*100).toFixed(0).padStart(3)}%  ${desc.join("  ") || "(none)"}`);
  }

  const pt = SECTIONS.find(s => s.id === "patents")!;
  const c2 = cam(pt.hold[0] + 0.5 * (pt.hold[1] - pt.hold[0]), aspect);
  const slabTags = SLABS.map((o, i) => {
    const r = proj(c2, new THREE.Vector3(...o).add(PATENT_FIELD.position));
    const bad = r.behind || Math.abs(r.x) > 1 || Math.abs(r.y) > 1 || r.y > topSafe;
    if (bad) problems++;
    return `${["I","II","III","IV"][i]}@(${r.x.toFixed(2)},${r.y.toFixed(2)})${bad ? " <<BAD" : ""}`;
  });
  console.log(` patents mid-hold: ${slabTags.join("  ")}`);
}
console.log(`\n${problems === 0 ? "PASS — nothing visible is off-frame or under the banner" : "FAIL — " + problems + " problems"}`);
