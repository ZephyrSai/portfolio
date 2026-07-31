import * as THREE from "three";
const J = "../src/lib/journey.ts";
const { sampleCamera, SECTIONS, PATENT_FIELD } = await import(J);

const CARDS = [
  { n: "01 IoT & Connectivity", x: 6.6, y: -0.6, z: -120.4 },
  { n: "02 Embedded",           x: 8.9, y: -2.7, z: -127.2 },
  { n: "03 Edge AI & Vision",   x: 7.4, y: -1.8, z: -134.0 },
  { n: "04 GenAI & Agents",     x: 9.0, y: -0.9, z: -139.1 },
  { n: "05 Twins & SCADA",      x: 7.0, y: -3.0, z: -143.9 },
  { n: "06 Sustainability",     x: 8.3, y: -1.1, z: -147.7 },
];
const SLAB_OFFSETS: [number,number,number][] = [[0.8,1.6,6.1],[1.9,3.1,2.3],[-1.1,1.4,-0.7],[0.7,3.5,-5.1]];

const pos = new THREE.Vector3(), tgt = new THREE.Vector3();
function cam(raw: number, aspect: number) {
  const fov = sampleCamera(raw, pos, tgt);
  const c = new THREE.PerspectiveCamera(fov, aspect, 0.1, 400);
  c.position.copy(pos); c.lookAt(tgt); c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}
const ndc = (c: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const v = p.clone().project(c);
  const behind = p.clone().applyMatrix4(c.matrixWorldInverse).z > 0;
  return { x: v.x, y: v.y, behind };
};
const tag = (r: {x:number;y:number;behind:boolean}, topSafe: number) =>
  r.behind ? "BEHIND" :
  Math.abs(r.x) > 1 || Math.abs(r.y) > 1 ? "OFF-SCREEN" :
  r.y > topSafe ? "UNDER BANNER" : "ok";

for (const [label, aspect, topSafe] of [["DESKTOP 1440x900", 1.6, 0.80], ["PHONE 375x812", 0.462, 0.72]] as const) {
  console.log(`\n================ ${label} ================`);
  const sk = SECTIONS.find(s => s.id === "skills")!;
  console.log(`\n--- SKILLS corridor (hold ${sk.hold[0].toFixed(3)}–${sk.hold[1].toFixed(3)}) ---`);
  for (const frac of [0, 0.5, 1]) {
    const raw = sk.hold[0] + frac * (sk.hold[1] - sk.hold[0]);
    const c = cam(raw, aspect);
    const inView = CARDS.map(cd => {
      const r = ndc(c, new THREE.Vector3(cd.x, cd.y, cd.z));
      return { cd, r, s: tag(r, topSafe) };
    });
    console.log(` hold ${(frac*100).toFixed(0)}% (camZ ${pos.z.toFixed(0)}, camX ${pos.x.toFixed(1)}):`);
    for (const { cd, r, s } of inView)
      console.log(`   ${cd.n.padEnd(22)} ndc(${r.x.toFixed(2).padStart(6)},${r.y.toFixed(2).padStart(6)})  ${s}`);
  }

  const pt = SECTIONS.find(s => s.id === "patents")!;
  console.log(`\n--- PATENT belt (hold ${pt.hold[0].toFixed(3)}–${pt.hold[1].toFixed(3)}) ---`);
  for (const frac of [0, 0.5, 1]) {
    const raw = pt.hold[0] + frac * (pt.hold[1] - pt.hold[0]);
    const c = cam(raw, aspect);
    console.log(` hold ${(frac*100).toFixed(0)}% (camZ ${pos.z.toFixed(0)}):`);
    SLAB_OFFSETS.forEach((o, i) => {
      const p = new THREE.Vector3(o[0], o[1], o[2]).add(PATENT_FIELD.position);
      const r = ndc(c, p);
      console.log(`   slab ${i+1}  ndc(${r.x.toFixed(2).padStart(6)},${r.y.toFixed(2).padStart(6)})  ${tag(r, topSafe)}`);
    });
  }
}
