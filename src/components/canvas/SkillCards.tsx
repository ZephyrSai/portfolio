"use client";

import { Float } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SKILLS, type Skill } from "@/lib/data";
import { GATES } from "@/lib/journey";
import { scrollState } from "@/lib/scroll";
import { makeGlowTexture, makeSkillCardTexture } from "@/lib/textures";

/**
 * SkillCards — six holographic telemetry panels floating along the skills
 * corridor (z -100..-142). The rocket threads between them; each card lazily
 * billboards toward the camera and fades in/out based on flight distance.
 */

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

/**
 * Each card is placed so it is **centred in frame at its own moment** in the
 * skills hold, roughly 13 units ahead of the camera, alternating left and
 * right of the flight axis.
 *
 * These are not hand-picked world coordinates — they were solved backwards
 * from target screen positions against the real camera path, using the
 * **portrait phone** aspect. That matters: the vertical FOV is fixed, so a
 * narrow viewport crops horizontally, and the previous hand-placed layout put
 * four of six cards entirely off-screen on a phone while card 01 was already
 * *behind* the camera before the section became readable.
 *
 * Because they are solved for the narrowest aspect, they sit comfortably
 * inside the frame on every wider one. Re-solve with `scripts/solve.mts` if the
 * skills leg in `journey.ts` is re-paced.
 */
type Slot = { x: number; y: number; z: number; side: 1 | -1 };

const LAYOUT: Slot[] = [
  { x: 6.6, y: -0.6, z: -120.4, side: -1 },
  { x: 8.9, y: -2.7, z: -127.2, side: 1 },
  { x: 7.4, y: -1.8, z: -134.0, side: -1 },
  { x: 9.0, y: -0.9, z: -139.1, side: 1 },
  { x: 7.0, y: -3.0, z: -143.9, side: -1 },
  { x: 8.3, y: -1.1, z: -147.7, side: 1 },
];

/* Scratch — zero per-frame allocations */
const UP = new THREE.Vector3(0, 1, 0);
const _mat4 = new THREE.Matrix4();
const _qTarget = new THREE.Quaternion();
const _wPos = new THREE.Vector3();

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

type CardProps = {
  skill: Skill;
  position: [number, number, number];
  /** +1 card sits right of the flight path, -1 left. */
  side: 1 | -1;
  plane: THREE.PlaneGeometry;
  glowTex: THREE.CanvasTexture;
};

function Card({ skill, position, side, plane, glowTex }: CardProps) {
  const inner = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const hoverScale = useRef(1);
  const glowBase = useRef(0.35);

  const cardMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({
      map: makeSkillCardTexture(skill),
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    m.toneMapped = false;
    m.fog = false;
    return m;
  }, [skill]);

  const glowMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });
    m.toneMapped = false;
    m.fog = false;
    return m;
  }, [glowTex]);

  const tickMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });
    m.toneMapped = false;
    m.fog = false;
    return m;
  }, [glowTex]);

  useEffect(() => {
    return () => {
      cardMat.map?.dispose();
      cardMat.dispose();
      glowMat.dispose();
      tickMat.dispose();
    };
  }, [cardMat, glowMat, tickMat]);

  useFrame((state, delta) => {
    const g = inner.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);

    // Distance-based reveal, gated to the skills section at both ends.
    // The window is tight on purpose: a card rises into view ~26 units out,
    // holds through its moment, and is gone shortly after it passes the
    // camera plane — otherwise all six stack up in frame at once.
    const dz = position[2] - state.camera.position.z;
    const p = scrollState.progress;
    const alpha =
      THREE.MathUtils.smoothstep(dz, -26, -17) *
      // Struck while still ~4 units ahead. A card held to the camera plane
      // swings hard off the side of frame first — on a narrow phone viewport
      // it is fully off-screen while still at full opacity.
      (1 - THREE.MathUtils.smoothstep(dz, -13, -7)) *
      THREE.MathUtils.smoothstep(
        p,
        GATES.skillCorridor[0],
        GATES.skillCorridor[1]
      ) *
      (1 -
        THREE.MathUtils.smoothstep(
          p,
          GATES.skillCorridorOut[0],
          GATES.skillCorridorOut[1]
        ));

    const visible = alpha > 0.004;
    g.visible = visible;

    // Hover response — damped, no react state
    hoverScale.current = THREE.MathUtils.damp(
      hoverScale.current,
      hovered.current ? 1.06 : 1,
      8,
      dt
    );
    glowBase.current = THREE.MathUtils.damp(
      glowBase.current,
      hovered.current ? 0.55 : 0.35,
      8,
      dt
    );

    cardMat.opacity = alpha;
    glowMat.opacity = glowBase.current * alpha;
    tickMat.opacity = 0.5 * alpha;

    g.scale.setScalar((0.85 + 0.15 * alpha) * hoverScale.current);

    if (!visible) return;

    // Billboard: track camera-facing tightly so the panel is never read
    // at a glancing (blurring) angle
    g.getWorldPosition(_wPos);
    _mat4.lookAt(state.camera.position, _wPos, UP);
    _qTarget.setFromRotationMatrix(_mat4);
    g.quaternion.slerp(_qTarget, 1 - Math.exp(-10 * dt));
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hovered.current = true;
  };
  const onOut = () => {
    hovered.current = false;
  };

  return (
    <group position={position}>
      <Float speed={1.6} rotationIntensity={0.1} floatIntensity={0.9}>
        <group ref={inner}>
          {/* Soft additive backlight */}
          <mesh
            geometry={plane}
            material={glowMat}
            position={[0, 0, -0.06]}
            scale={[5.0, 2.9, 1]}
            renderOrder={14}
          />
          {/* Main HUD panel */}
          <mesh
            geometry={plane}
            material={cardMat}
            scale={[4.8, 2.7, 1]}
            renderOrder={15}
            onPointerOver={onOver}
            onPointerOut={onOut}
          />
          {/* Connector tick angled toward the flight path */}
          <mesh
            geometry={plane}
            material={tickMat}
            position={[-side * 0.5, -2.1, 0]}
            rotation={[0, 0, -side * 0.42]}
            scale={[0.07, 1.35, 1]}
            renderOrder={14}
          />
        </group>
      </Float>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* SkillCards                                                          */
/* ------------------------------------------------------------------ */

export default function SkillCards() {
  const shared = useMemo(() => {
    return {
      plane: new THREE.PlaneGeometry(1, 1),
      glowTex: makeGlowTexture("rgba(76,201,240,0.55)"),
    };
  }, []);

  useEffect(() => {
    return () => {
      shared.plane.dispose();
      shared.glowTex.dispose();
    };
  }, [shared]);

  return (
    <group>
      {SKILLS.map((skill, i) => {
        const slot = LAYOUT[i % LAYOUT.length];
        return (
          <Card
            key={skill.name}
            skill={skill}
            position={[slot.x, slot.y, slot.z]}
            side={slot.side}
            plane={shared.plane}
            glowTex={shared.glowTex}
          />
        );
      })}
    </group>
  );
}
