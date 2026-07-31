"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PATENT_FIELD, sectionProgress } from "@/lib/journey";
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
 * Slab placement, in world space, relative to `PATENT_FIELD`.
 *
 * This was a ring of radius 8.6 around the flight axis. At the ~17-unit
 * viewing distance the camera holds during this leg, a ring that size throws
 * every slab into the corners of a desktop frame and **completely off-screen
 * on a phone** — the whole landmark was invisible on mobile and easy to miss
 * on desktop.
 *
 * It is now a corridor of monoliths receding into depth, solved backwards
 * from target screen positions at the portrait phone aspect (see
 * `scripts/solve.mts`), so all four sit in the readable band on the narrowest
 * viewport and comfortably inside the frame on every wider one.
 */
const SLAB_OFFSETS: [number, number, number][] = [
  [0.8, 1.6, 6.1], // I   — nearest, lower left
  [1.9, 3.1, 2.3], // II  — upper right
  [-1.1, 1.4, -0.7], // III — left, mid depth
  [0.7, 3.5, -5.1], // IV  — furthest, upper right
];

const SLAB_W = 0.9;
const SLAB_H = 6.2;
const SLAB_D = 0.4;
const PLAQUE_W = 3.5;
const PLAQUE_H = 5.8;
const GLOW_W = 4.4;
const GLOW_H = 6.8;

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
  slabGeo: THREE.BoxGeometry;
  plaqueGeo: THREE.PlaneGeometry;
  glowGeo: THREE.PlaneGeometry;
  slabMat: THREE.MeshStandardMaterial;
};

function Monolith({
  patent,
  index,
  slabGeo,
  plaqueGeo,
  glowGeo,
  slabMat,
}: MonolithProps) {
  const billboardRef = useRef<THREE.Group>(null);
  const slabRef = useRef<THREE.Mesh>(null);

  const offset = SLAB_OFFSETS[index % SLAB_OFFSETS.length];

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
    <group position={offset}>
      <mesh ref={slabRef} geometry={slabGeo} material={slabMat} />
      <group ref={billboardRef} position={[0, 0, 1.1]}>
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
