"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  PATENT_FIELD,
  placeInView,
  section,
  sectionProgress,
} from "@/lib/journey";
import { scrollState } from "@/lib/scroll";
import { PATENTS, type Patent } from "@/lib/data";
import { makeGlowTexture, makePatentPlaqueTexture } from "@/lib/textures";

/**
 * The patent belt — four monoliths receding into depth ahead of the camera,
 * with a debris field drifting around them. The rocket passes below.
 *
 * Deliberately gold rather than cyan: the belt is a different class of object
 * from the skill corridor and the project orbit, and should read that way at
 * a glance.
 */

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

/**
 * Where the four monoliths sit, as **target screen positions** rather than
 * world coordinates: `[ndcX, ndcY, distance]`.
 *
 * No single world layout works for both shapes. `fov` is vertical, so a
 * portrait phone crops horizontally, and the two viewports also lose opposite
 * halves of the frame to the patents panel — the left side on desktop, the
 * bottom on mobile. A fixed layout that clears one is buried by the other, and
 * an earlier ring put all four slabs off-screen on a phone entirely.
 *
 * These are resolved to world positions at mount, using the live aspect and
 * the camera pose at the middle of the patents hold. Positions stay fixed in
 * the world after that, so the slabs still pass by as you fly through — they
 * are only *composed* per viewport, not pinned to the camera.
 */
type SlabTarget = [ndcX: number, ndcY: number, dist: number];

/** Landscape: the panel owns the left of the frame, so the belt sits right. */
const SLABS_LANDSCAPE: SlabTarget[] = [
  [0.3, -0.34, 15],
  [0.62, 0.16, 18],
  [0.3, 0.4, 22],
  [0.66, -0.22, 26],
];

/** Portrait: the panel is a bottom sheet, so the belt fills the upper band. */
const SLABS_PORTRAIT: SlabTarget[] = [
  [-0.38, 0.14, 15],
  [0.4, 0.18, 18],
  [-0.32, 0.56, 22],
  [0.34, 0.6, 26],
];

/** Aspect at or above which the landscape composition is used. */
const LANDSCAPE_ASPECT = 1.1;

// Sized so a monolith reads as roughly a fifth of the frame height at the
// near end. The previous 5.8-unit plaques filled half the screen, overlapped
// each other and buried the panel behind them.
const SLAB_W = 0.5;
const SLAB_H = 3.4;
const SLAB_D = 0.22;
const PLAQUE_W = 1.63;
const PLAQUE_H = 2.6;
const GLOW_W = 2.3;
const GLOW_H = 3.4;

/**
 * How much of the ambient motion survives once the visitor stops scrolling.
 * Not zero — a dead-still belt looks broken — but low enough that a plaque
 * holds its place while you read it.
 */
const CALM_MOTION = 0.12;

/**
 * Ambient clock, advanced by the root each frame at a scroll-aware rate and
 * read by the monoliths. A shared mutable object rather than per-child state
 * because there is exactly one belt in the scene and every slab must stay in
 * phase with its neighbours.
 */
const beltClock = { t: 0 };

const DEBRIS_COUNT = 46;

const GOLD = "#d4a857";

const _parentQ = new THREE.Quaternion();

/** Shared reveal envelope: fades in on entry, out as the belt falls behind. */
function revealAlpha(): number {
  const sp = sectionProgress(scrollState.progress, "patents");
  return (
    THREE.MathUtils.smoothstep(sp, 0.04, 0.18) *
    (1 - THREE.MathUtils.smoothstep(sp, 0.88, 1))
  );
}

/* ------------------------------------------------------------------ */
/* One monolith                                                        */
/* ------------------------------------------------------------------ */

type MonolithProps = {
  patent: Patent;
  index: number;
  /** World position, resolved from the screen-space target for this viewport. */
  position: THREE.Vector3;
  slabGeo: THREE.BoxGeometry;
  plaqueGeo: THREE.PlaneGeometry;
  glowGeo: THREE.PlaneGeometry;
  slabMat: THREE.MeshStandardMaterial;
};

function Monolith({
  patent,
  index,
  position,
  slabGeo,
  plaqueGeo,
  glowGeo,
  slabMat,
}: MonolithProps) {
  const billboardRef = useRef<THREE.Group>(null);
  const slabRef = useRef<THREE.Mesh>(null);

  const { plaqueMat, glowMat } = useMemo(() => {
    const plaqueMat = new THREE.MeshBasicMaterial({
      map: makePatentPlaqueTexture(patent),
      transparent: true,
      toneMapped: false,
      depthWrite: false,
      opacity: 0,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      map: makeGlowTexture("rgba(212,168,87,0.55)"),
      transparent: true,
      toneMapped: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });
    return { plaqueMat, glowMat };
  }, [patent]);

  useEffect(() => {
    return () => {
      plaqueMat.map?.dispose();
      glowMat.map?.dispose();
      plaqueMat.dispose();
      glowMat.dispose();
    };
  }, [plaqueMat, glowMat]);

  useFrame((state) => {
    const bb = billboardRef.current;
    if (!bb || !bb.parent) return;


    // Billboard the plaque in world space so the engraving always faces the
    // camera, while the slab behind it keeps its own orientation.
    bb.parent.getWorldQuaternion(_parentQ);
    _parentQ.invert();
    bb.quaternion.copy(_parentQ).multiply(state.camera.quaternion);

    const alpha = revealAlpha();
    plaqueMat.opacity = alpha;

    // Halo breathes out of phase per slab, but flattens out while reading —
    // a pulsing glow behind small text is exactly what you don't want.
    const breath = 1 - 0.75 * scrollState.calm;
    const pulse = 0.62 + 0.38 * breath * Math.sin(beltClock.t * 0.7 + index * 1.6);
    glowMat.opacity = alpha * 0.5 * pulse;

    // Slabs sway rather than spin. A continuous rotation swings a thin slab
    // edge-on and back, which flickers distractingly behind the plaque.
    const slab = slabRef.current;
    if (slab) {
      slab.rotation.y = Math.sin(beltClock.t * 0.18 + index * 1.7) * 0.42;
      slab.rotation.z = Math.sin(beltClock.t * 0.3 + index) * 0.05;
    }
  });

  return (
    <group position={position}>
      <mesh ref={slabRef} geometry={slabGeo} material={slabMat} />
      <group ref={billboardRef} position={[0, 0, 0.6]}>
        <mesh
          geometry={glowGeo}
          material={glowMat}
          position={[0, 0, -0.06]}
          renderOrder={14}
        />
        <mesh geometry={plaqueGeo} material={plaqueMat} renderOrder={15} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export default function PatentBelt() {
  const rootRef = useRef<THREE.Group>(null);
  const debrisRef = useRef<THREE.InstancedMesh>(null);

  // Recomposed whenever the viewport shape changes — rotating a phone flips
  // between the two layouts. Rounded so a one-pixel resize doesn't churn.
  const aspect = useThree((s) => s.viewport.aspect);
  const aspectKey = Math.round(aspect * 20) / 20;

  /** Screen-space targets resolved to world positions, local to the field. */
  const slabPositions = useMemo(() => {
    const targets =
      aspectKey >= LANDSCAPE_ASPECT ? SLABS_LANDSCAPE : SLABS_PORTRAIT;
    const hold = section("patents").hold;
    const mid = hold[0] + (hold[1] - hold[0]) * 0.45;
    return targets.map(([nx, ny, d]) =>
      placeInView(mid, nx, ny, d, aspectKey).sub(PATENT_FIELD.position)
    );
  }, [aspectKey]);

  const { slabGeo, plaqueGeo, glowGeo, slabMat, debrisGeo, debrisMat } =
    useMemo(
      () => ({
        slabGeo: new THREE.BoxGeometry(SLAB_W, SLAB_H, SLAB_D),
        plaqueGeo: new THREE.PlaneGeometry(PLAQUE_W, PLAQUE_H),
        glowGeo: new THREE.PlaneGeometry(GLOW_W, GLOW_H),
        slabMat: new THREE.MeshStandardMaterial({
          color: "#141019",
          emissive: GOLD,
          emissiveIntensity: 0.5,
          roughness: 0.35,
          metalness: 0.85,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
        debrisGeo: new THREE.IcosahedronGeometry(0.42, 0),
        debrisMat: new THREE.MeshStandardMaterial({
          color: "#241c14",
          emissive: GOLD,
          emissiveIntensity: 0.22,
          roughness: 0.9,
          metalness: 0.3,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      }),
      []
    );

  /** Fixed debris layout — deterministic, so it never reshuffles on re-render. */
  const debris = useMemo(() => {
    const out: { pos: THREE.Vector3; scale: number; spin: number }[] = [];
    for (let i = 0; i < DEBRIS_COUNT; i++) {
      // Cheap deterministic hash — keeps the field stable without a PRNG dep
      const a = (i * 2.39996) % (Math.PI * 2);
      const rJitter = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const zJitter = ((Math.sin(i * 78.233) * 12345.678) % 1 + 1) % 1;
      const sJitter = ((Math.sin(i * 39.425) * 24634.123) % 1 + 1) % 1;
      // Debris hugs the corridor the slabs occupy rather than ringing the
      // camera, so it reads as a field you're flying into.
      const radius = 3.2 + rJitter * 5.5;
      out.push({
        pos: new THREE.Vector3(
          Math.cos(a) * radius * 0.75,
          1.8 + Math.sin(a) * radius * 0.55,
          (zJitter - 0.5) * 22
        ),
        scale: 0.3 + sJitter * 1.1,
        spin: 0.2 + sJitter * 0.8,
      });
    }
    return out;
  }, []);

  useEffect(() => {
    return () => {
      slabGeo.dispose();
      plaqueGeo.dispose();
      glowGeo.dispose();
      slabMat.dispose();
      debrisGeo.dispose();
      debrisMat.dispose();
    };
  }, [slabGeo, plaqueGeo, glowGeo, slabMat, debrisGeo, debrisMat]);

  // Debris transforms are static apart from spin — lay them out once.
  useEffect(() => {
    const mesh = debrisRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    debris.forEach((d, i) => {
      e.set(d.spin * 3, d.spin * 5, d.spin * 2);
      q.setFromEuler(e);
      s.setScalar(d.scale);
      m.compose(d.pos, q, s);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [debris]);

  useFrame((_state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const alpha = revealAlpha();
    // Invisible groups skip their whole subtree — free culling when off-screen
    root.visible = alpha > 0.012;
    if (!root.visible) return;

    // Ambient motion scales with how actively the visitor is scrolling: full
    // drift in transit, near-still once they park to read.
    const motion = 1 - (1 - CALM_MOTION) * scrollState.calm;
    beltClock.t += delta * motion;

    slabMat.opacity = alpha;
    slabMat.emissiveIntensity = 0.42 + 0.28 * Math.sin(beltClock.t);
    debrisMat.opacity = alpha * 0.9;
  });

  return (
    // No rotation on the root: SLAB_OFFSETS are solved in world space against
    // the camera path, so any tilt here would move them off the framing they
    // were computed for.
    <group ref={rootRef} position={PATENT_FIELD.position} visible={false}>
      {/* Warm key light so the slabs read as metal, not silhouettes */}
      <pointLight position={[0, 2, 8]} intensity={22} distance={44} color={GOLD} />

      {PATENTS.map((patent, i) => (
        <Monolith
          key={patent.id}
          patent={patent}
          index={i}
          position={slabPositions[i % slabPositions.length]}
          slabGeo={slabGeo}
          plaqueGeo={plaqueGeo}
          glowGeo={glowGeo}
          slabMat={slabMat}
        />
      ))}

      <instancedMesh
        ref={debrisRef}
        args={[debrisGeo, debrisMat, DEBRIS_COUNT]}
        renderOrder={13}
      />
    </group>
  );
}
