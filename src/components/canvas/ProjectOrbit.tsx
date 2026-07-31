"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  PROJECTS_PLANET,
  PROJECTS_RING_TILT,
  projectsOrbitBlend,
  sectionAt,
  sectionProgress,
} from "@/lib/journey";
import { scrollState } from "@/lib/scroll";
import { useCoarsePointer } from "@/lib/media";
import { PROJECTS, type Project, type ProjectCategory } from "@/lib/data";
import { useUIStore } from "@/lib/store";
import {
  makeGlowTexture,
  makeProjectCardTexture,
} from "@/lib/textures";

/**
 * The interactive centerpiece: the projects orbiting inside the ring like
 * satellites — minimal HUD panels that billboard to the camera, glow on
 * hover, and open the detail modal on click.
 */

/* ------------------------------------------------------------------ */
/* Constants + module-level scratch (zero per-frame allocations)       */
/* ------------------------------------------------------------------ */

const CARD_W = 4.8;
const CARD_H = 3.0;
const GLOW_W = 5.0;
const GLOW_H = 3.2;
/**
 * The pickable plane is deliberately larger than the artwork. Fingers are
 * imprecise and the cards are small at orbit distance — without the margin,
 * tapping a card on a phone is a coin flip.
 */
const HIT_W = 6.4;
const HIT_H = 4.2;

/**
 * Carousel drift, rad/s at full scroll speed. The camera already laps the
 * planet as you scroll; this is only a slow counter-drift for life, so it
 * stays well below the lap rate — otherwise the cards move twice and the
 * titles never hold still long enough to read.
 */
const CAROUSEL_SPEED = 0.006;

/** Fraction of ambient drift left once the visitor stops scrolling. */
const CALM_MOTION = 0.1;
const HOVER_SCALE = 1.14;
const GLOW_BASE = 0.3;
const GLOW_HOVER = 0.6;
/**
 * Touch has no hover, so the cards would sit inert with no hint that they do
 * anything. A brighter resting glow on coarse pointers is the affordance.
 */
const GLOW_BASE_TOUCH = 0.46;
/** How long a tap's highlight lingers before releasing. */
const TAP_FEEDBACK_MS = 900;

// Three staggered lanes (radius + height) so adjacent cards never stack
// in projection, even with the orbit-time scale boost.
const LANE_RADIUS: [number, number, number] = [19, 23.5, 27.5];
const LANE_Y: [number, number, number] = [-1.8, 0.5, 2.6];

/** Category decides the lane: delivered work flies closest, toys furthest. */
const LANE_OF: Record<ProjectCategory, 0 | 1 | 2> = {
  flagship: 0,
  labs: 1,
  play: 2,
};

/** Radial phase per lane so cards in different lanes never line up. */
const LANE_PHASE: Record<ProjectCategory, number> = {
  flagship: 0,
  labs: 0.42,
  play: 0.84,
};

/**
 * Precomputed lane + angle per project. Cards are spread evenly *within
 * their own lane* rather than across the whole set, so adding a project to
 * one category never re-spaces the others.
 */
const LAYOUT = (() => {
  const total: Record<string, number> = {};
  for (const p of PROJECTS) total[p.category] = (total[p.category] ?? 0) + 1;

  const seen: Record<string, number> = {};
  const map = new Map<string, { lane: 0 | 1 | 2; angle: number }>();
  for (const p of PROJECTS) {
    const i = seen[p.category] ?? 0;
    seen[p.category] = i + 1;
    map.set(p.id, {
      lane: LANE_OF[p.category],
      angle: LANE_PHASE[p.category] + (i * Math.PI * 2) / total[p.category],
    });
  }
  return map;
})();

const _parentQ = new THREE.Quaternion();

/** Shared reveal envelope for the whole orbit group. */
function revealAlpha(): number {
  const sp = sectionProgress(scrollState.progress, "projects");
  return (
    THREE.MathUtils.smoothstep(sp, 0.03, 0.16) *
    (1 - THREE.MathUtils.smoothstep(sp, 0.93, 1))
  );
}

function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ------------------------------------------------------------------ */
/* Single orbiting card                                                */
/* ------------------------------------------------------------------ */

type CardProps = {
  project: Project;
  cardGeo: THREE.PlaneGeometry;
  glowGeo: THREE.PlaneGeometry;
  hitGeo: THREE.PlaneGeometry;
  hitMat: THREE.Material;
  coarse: boolean;
};

function ProjectCard({
  project,
  cardGeo,
  glowGeo,
  hitGeo,
  hitMat,
  coarse,
}: CardProps) {
  const billboardRef = useRef<THREE.Group>(null);
  const alphaRef = useRef(0);
  const glowRest = coarse ? GLOW_BASE_TOUCH : GLOW_BASE;
  const targets = useRef({ scale: 1, glow: glowRest });
  const glowCurrent = useRef(glowRest);
  const hoverScale = useRef(1);
  const tapTimer = useRef<number | null>(null);

  const { lane, angle } = LAYOUT.get(project.id)!;
  const radius = LANE_RADIUS[lane];
  const yOff = LANE_Y[lane];

  const { cardMat, glowMat } = useMemo(() => {
    const cardTex = makeProjectCardTexture(project);
    const glowTex = makeGlowTexture(hexToRgba(project.colorA, 0.5));

    const cardMat = new THREE.MeshBasicMaterial({
      map: cardTex,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
      opacity: 0,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });
    return { cardMat, glowMat };
  }, [project]);

  useEffect(() => {
    return () => {
      cardMat.map?.dispose();
      glowMat.map?.dispose();
      cardMat.dispose();
      glowMat.dispose();
    };
  }, [cardMat, glowMat]);

  useFrame((state, delta) => {
    const bb = billboardRef.current;
    if (!bb || !bb.parent) return;

    // Billboard in world space: quaternion = parentWorldQuat^-1 * cameraQuat
    bb.parent.getWorldQuaternion(_parentQ);
    _parentQ.invert();
    bb.quaternion.copy(_parentQ).multiply(state.camera.quaternion);

    // Reveal envelope
    const alpha = revealAlpha();
    alphaRef.current = alpha;

    // Hover animation (damped toward targets), enlarged while the camera
    // laps the planet so titles stay readable from orbit distance.
    const boost = 1 + 0.55 * projectsOrbitBlend(scrollState.progress);
    const s = THREE.MathUtils.damp(
      hoverScale.current,
      targets.current.scale,
      6,
      delta
    );
    hoverScale.current = s;
    bb.scale.setScalar(s * boost);
    glowCurrent.current = THREE.MathUtils.damp(
      glowCurrent.current,
      targets.current.glow,
      6,
      delta
    );

    cardMat.opacity = alpha;
    glowMat.opacity = glowCurrent.current * alpha;
  });

  const highlight = () => {
    targets.current.scale = HOVER_SCALE;
    targets.current.glow = GLOW_HOVER;
  };

  const release = () => {
    targets.current.scale = 1;
    targets.current.glow = glowRest;
  };

  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    // Touch synthesises a pointerover on tap; the tap handler owns feedback
    // there, and honouring both would leave the card stuck enlarged.
    if (coarse) return;
    e.stopPropagation();
    if (alphaRef.current < 0.5) return;
    useUIStore.getState().setHoveredProject(project.id);
    highlight();
  };

  const onPointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (coarse) return;
    e.stopPropagation();
    const store = useUIStore.getState();
    if (store.hoveredProject === project.id) store.setHoveredProject(null);
    release();
  };

  /** Immediate visual acknowledgement — a tap should feel like it landed. */
  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!coarse) return;
    e.stopPropagation();
    if (alphaRef.current < 0.5) return;
    highlight();
    if (tapTimer.current) window.clearTimeout(tapTimer.current);
    tapTimer.current = window.setTimeout(release, TAP_FEEDBACK_MS);
  };

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (alphaRef.current < 0.5) return;
    if (sectionAt(scrollState.progress) !== "projects") return;
    useUIStore.getState().setSelectedProject(project.id);
  };

  useEffect(() => {
    return () => {
      if (tapTimer.current) window.clearTimeout(tapTimer.current);
    };
  }, []);

  return (
    <group rotation={[0, angle, 0]}>
      <group ref={billboardRef} position={[radius, yOff, 0]}>
        <mesh
          geometry={glowGeo}
          material={glowMat}
          position={[0, 0, -0.05]}
          renderOrder={17}
        />
        <mesh geometry={cardGeo} material={cardMat} renderOrder={18} />
        {/* Invisible oversized picker, in front of the artwork. Kept separate
            so the generous touch margin never affects what's drawn. */}
        <mesh
          geometry={hitGeo}
          material={hitMat}
          position={[0, 0, 0.02]}
          onPointerOver={onPointerOver}
          onPointerOut={onPointerOut}
          onPointerDown={onPointerDown}
          onClick={onClick}
        />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Ambient mini-satellites                                             */
/* ------------------------------------------------------------------ */

const SATS = [
  { radius: 18.2, speed: 0.35, phase: 1.7, y: 1.5 },
  { radius: 27.2, speed: -0.22, phase: 4.4, y: -1.2 },
] as const;

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export default function ProjectOrbit() {
  const coarse = useCoarsePointer();
  const rootRef = useRef<THREE.Group>(null);
  /** Ambient clock, advanced at a scroll-aware rate rather than wall time. */
  const orbitClock = useRef(0);
  const carouselRef = useRef<THREE.Group>(null);
  const satRefs = useRef<(THREE.Mesh | null)[]>([null, null]);

  const { cardGeo, glowGeo, hitGeo, hitMat, satGeo, satMat } = useMemo(() => {
    return {
      cardGeo: new THREE.PlaneGeometry(CARD_W, CARD_H),
      glowGeo: new THREE.PlaneGeometry(GLOW_W, GLOW_H),
      hitGeo: new THREE.PlaneGeometry(HIT_W, HIT_H),
      hitMat: new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
      }),
      satGeo: new THREE.BoxGeometry(0.3, 0.3, 0.3),
      satMat: new THREE.MeshStandardMaterial({
        color: "#0a1220",
        emissive: "#4cc9f0",
        emissiveIntensity: 1.6,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        roughness: 0.4,
        metalness: 0.6,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      glowGeo.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      satGeo.dispose();
      satMat.dispose();
    };
  }, [cardGeo, glowGeo, hitGeo, hitMat, satGeo, satMat]);

  useFrame((_state, delta) => {
    const root = rootRef.current;
    const carousel = carouselRef.current;
    if (!root || !carousel) return;

    // Slow orbital revolution around the ring's local Y, damped to almost
    // nothing once the visitor parks — a card has to hold still to be read.
    const motion = 1 - (1 - CALM_MOTION) * scrollState.calm;
    carousel.rotation.y += CAROUSEL_SPEED * delta * motion;
    orbitClock.current += delta * motion;

    const alpha = revealAlpha();
    // Invisible meshes don't raycast — gates hover/click for free
    root.visible = alpha > 0.012;

    // Drop any stale hover once the orbit fades (e.g. user scrolled away
    // without moving the mouse) so the HUD chip doesn't stick around.
    if (alpha < 0.5) {
      const store = useUIStore.getState();
      if (store.hoveredProject) store.setHoveredProject(null);
    }

    // Mini-satellites drifting on their own lanes — on the same calmed clock
    // so nothing in the ring keeps racing while the cards are being read.
    const t = orbitClock.current;
    satMat.opacity = alpha * 0.85;
    for (let i = 0; i < SATS.length; i++) {
      const sat = satRefs.current[i];
      if (!sat) continue;
      const cfg = SATS[i];
      const a = t * cfg.speed + cfg.phase;
      sat.position.set(
        Math.cos(a) * cfg.radius,
        cfg.y + Math.sin(t * 0.8 + cfg.phase) * 0.4,
        Math.sin(a) * cfg.radius
      );
      sat.rotation.x = t * 0.6 + cfg.phase;
      sat.rotation.y = t * 0.45;
    }
  });

  return (
    <group
      ref={rootRef}
      position={PROJECTS_PLANET.position}
      rotation={PROJECTS_RING_TILT}
      visible={false}
    >
      <group ref={carouselRef}>
        {PROJECTS.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            cardGeo={cardGeo}
            glowGeo={glowGeo}
            hitGeo={hitGeo}
            hitMat={hitMat}
            coarse={coarse}
          />
        ))}
      </group>
      {SATS.map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            satRefs.current[i] = m;
          }}
          geometry={satGeo}
          material={satMat}
          renderOrder={16}
        />
      ))}
    </group>
  );
}
