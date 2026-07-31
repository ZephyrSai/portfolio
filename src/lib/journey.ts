import * as THREE from "three";

/**
 * The journey map — single source of truth for the scroll-driven flight.
 *
 * World layout: the voyage travels along -Z. Scroll progress p ∈ [0,1]
 * drives the camera and rocket along keyframed paths through the scene.
 */

export type SectionId =
  | "hero"
  | "launch"
  | "about"
  | "experience"
  | "skills"
  | "patents"
  | "projects"
  | "contact";

/* ------------------------------------------------------------------ */
/* The pacing table — the one place to tune how the journey feels      */
/* ------------------------------------------------------------------ */

/**
 * Every landmark's scroll budget, measured in **screens** (100vh each), plus
 * the slice of the flight timeline its readable plateau covers.
 *
 * - `approach` / `depart` — screens spent flying in and out. Fast.
 * - `hold` — screens spent parked at the landmark, panel readable. The
 *   flight barely advances here, so this is where the reading happens.
 * - `flight` — `[start, end]` on the original keyframe timeline that the hold
 *   maps onto. A narrow span means a near-standstill; a wide one (projects)
 *   means the motion itself is the content.
 *
 * Page length, section ranges, panel fade envelopes and the dwell curve are
 * all derived from this. Change a number here and everything follows — there
 * are no hand-computed progress constants left to drift out of sync.
 */
const LEGS: {
  id: SectionId;
  label: string;
  approach: number;
  hold: number;
  depart: number;
  flight: [number, number];
}[] = [
  { id: "hero", label: "Home", approach: 0, hold: 1.0, depart: 0.2, flight: [0.0, 0.06] },
  { id: "launch", label: "Launch", approach: 0.2, hold: 0.8, depart: 0.2, flight: [0.1, 0.15] },
  { id: "about", label: "About", approach: 0.7, hold: 1.9, depart: 0.5, flight: [0.225, 0.248] },
  { id: "experience", label: "Work", approach: 0.7, hold: 2.1, depart: 0.5, flight: [0.37, 0.395] },
  // The corridor fly-through IS the skills content — it drifts rather than
  // stops, and needs enough flight span that all six cards clear the frame
  // in sequence instead of piling up.
  { id: "skills", label: "Skills", approach: 0.5, hold: 2.2, depart: 0.4, flight: [0.463, 0.527] },
  { id: "patents", label: "Patents", approach: 0.6, hold: 2.6, depart: 0.5, flight: [0.575, 0.6] },
  // 21 cards have to sweep past in one 360° lap, so this hold is by far the
  // longest on the page — a full lap in less than this reads as a blur.
  { id: "projects", label: "Projects", approach: 0.6, hold: 6.0, depart: 0.5, flight: [0.665, 0.795] },
  { id: "contact", label: "Contact", approach: 0.7, hold: 1.7, depart: 1.1, flight: [0.865, 0.885] },
];

const TOTAL_SCREENS = LEGS.reduce(
  (sum, l) => sum + l.approach + l.hold + l.depart,
  0
);

/**
 * Page height in screens. One extra so the last screen of the journey is
 * fully scrollable (scroll range = scrollHeight - innerHeight).
 */
export const TOTAL_PAGES = TOTAL_SCREENS + 1;

/**
 * Sections in RAW scroll space — what the wheel/finger actually drives.
 * `hold` is the readable plateau; `sectionAnchor()` returns its midpoint.
 */
export const SECTIONS: {
  id: SectionId;
  label: string;
  range: [number, number];
  hold: [number, number];
}[] = (() => {
  let cursor = 0;
  return LEGS.map((leg) => {
    const start = cursor;
    const holdStart = start + leg.approach;
    const holdEnd = holdStart + leg.hold;
    cursor = holdEnd + leg.depart;
    return {
      id: leg.id,
      label: leg.label,
      range: [start / TOTAL_SCREENS, cursor / TOTAL_SCREENS] as [number, number],
      hold: [holdStart / TOTAL_SCREENS, holdEnd / TOTAL_SCREENS] as [
        number,
        number,
      ],
    };
  });
})();

/** Raw progress worth one screen of scrolling — handy for deriving margins. */
export const SCREEN = 1 / TOTAL_SCREENS;

const SECTION_BY_ID = new Map(SECTIONS.map((s) => [s.id, s]));

/** Look up a section's raw range/hold. Throws on an unknown id at startup. */
export function section(id: SectionId) {
  const s = SECTION_BY_ID.get(id);
  if (!s) throw new Error(`Unknown section: ${id}`);
  return s;
}

/**
 * Panel fade envelope for a section: `[fadeInStart, fadeInEnd, fadeOutStart,
 * fadeOutEnd]` in raw progress. The panel is fully opaque across the entire
 * hold — fading in during the approach and out during the departure — so the
 * plateau is never spent looking at a half-transparent card.
 */
export function sectionEnvelope(
  id: SectionId
): [number, number, number, number] {
  const leg = LEGS.find((l) => l.id === id)!;
  const s = section(id);
  return [
    s.hold[0] - leg.approach * 0.62 * SCREEN,
    s.hold[0],
    s.hold[1],
    s.hold[1] + leg.depart * 0.62 * SCREEN,
  ];
}

/* ------------------------------------------------------------------ */
/* Reading dwell — raw scroll → flight progress                        */
/* ------------------------------------------------------------------ */

/**
 * The flight has two clocks.
 *
 * **Raw progress** is what you drive: scroll position over page height. Every
 * panel envelope, reveal gate and section lookup runs on raw.
 *
 * **Flight progress** is what the camera and rocket follow along their
 * keyframed paths. `flightProgress` maps one to the other with a plateau at
 * every landmark: the approach is quick, then the flight slows to roughly a
 * quarter speed while the panel is readable, then it leaves quickly. Without
 * this the two clocks are identical and a single trackpad flick carries you
 * clean through a landmark before you've read it.
 *
 * The control points below are `[raw, flight]`. Flight values are positions on
 * the original keyframe timeline, so the choreography is untouched — only its
 * pacing is redistributed.
 */
const DWELL_POINTS: [raw: number, flight: number][] = (() => {
  const pts: [number, number][] = [];
  LEGS.forEach((leg, i) => {
    const s = SECTIONS[i];
    // Each hold contributes its two endpoints; the transit between one hold's
    // end and the next hold's start is what the spline fills in — fast, since
    // it covers a lot of flight in few screens.
    pts.push([s.hold[0], leg.flight[0]]);
    pts.push([s.hold[1], leg.flight[1]]);
  });
  // Anchor both ends so the flight starts on the pad and finishes in the sun.
  if (pts[0][0] > 0) pts.unshift([0, 0]);
  else pts[0] = [0, 0];
  pts.push([1, 1]);
  return pts;
})();

/**
 * Fritsch–Carlson monotone cubic interpolation.
 *
 * Plain linear segments would work, but the slope changes 4–7× at every
 * hold boundary and that reads as the ship jerking to a halt. A monotone
 * cubic smooths the speed changes while guaranteeing the map never
 * overshoots or reverses — scrolling down can never move the flight
 * backwards, whatever control points are chosen.
 */
function buildMonotoneSpline(xs: number[], ys: number[]) {
  const n = xs.length;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = xs[i + 1] - xs[i];
    slope[i] = (ys[i + 1] - ys[i]) / dx[i];
  }

  const m: number[] = new Array(n);
  m[0] = slope[0];
  m[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      m[i] = 0; // local extremum — flatten to stay monotone
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      m[i] = (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = n - 2;
    for (let k = 0; k < n - 1; k++) {
      if (x < xs[k + 1]) {
        i = k;
        break;
      }
    }
    const h = dx[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

const dwellSpline = buildMonotoneSpline(
  DWELL_POINTS.map((d) => d[0]),
  DWELL_POINTS.map((d) => d[1])
);

/** Raw scroll progress → flight progress along the keyframed paths. */
export function flightProgress(raw: number): number {
  return dwellSpline(THREE.MathUtils.clamp(raw, 0, 1));
}

/** Landmark positions — everything in the scene anchors to these. */
export const ABOUT_PLANET = {
  position: new THREE.Vector3(-24, 5, -70),
  radius: 11,
};

/** The work-log station drifts here — visited between Earth and the corridor. */
export const STATION = {
  position: new THREE.Vector3(-14, 2, -96),
};

export const SKILLS_CENTER = new THREE.Vector3(9, -2, -128);

/**
 * The patent belt — a drifting field of monoliths the rocket threads on the
 * way out of the skills corridor. Sits in the empty stretch the flight path
 * already crossed between the corridor and the projects planet.
 */
export const PATENT_FIELD = {
  position: new THREE.Vector3(6, 0.5, -156),
  /** Radius of the belt ring the monoliths are scattered along. */
  radius: 13,
};

export const PROJECTS_PLANET = {
  position: new THREE.Vector3(-4, -3, -186),
  radius: 13,
  ringInner: 16,
  ringOuter: 30,
};

export const CONTACT_SUN = {
  position: new THREE.Vector3(28, 9, -262),
  radius: 7,
};

/**
 * Where the rocket rams the sun — the surface point on its incoming line.
 * The finale explosion (SunImpact) anchors here and the rocket path ends here.
 */
export const IMPACT_POINT = new THREE.Vector3(24.7, 8.2, -256);

/**
 * Finale ramp: 0 until the rocket nears the sun, 1 once it has plunged in.
 * Drives the rocket's disintegration, the explosion, and the sun flare.
 */
export function impactProgress(p: number): number {
  // Raw-space, and deliberately only after the contact hold ends, so the
  // finale never fires while the panel is still being read. Completes a hair
  // before the very end so it fully resolves even if the scroll settles short
  // of 1.0.
  return THREE.MathUtils.smoothstep(p, section("contact").hold[1], 0.998);
}

/**
 * Raw-progress gates for effects that key off *where you are* rather than
 * where the flight is. Centralised here so re-pacing the journey can't leave
 * a reveal stranded at a stale hard-coded number — which is exactly what used
 * to happen every time the section ranges moved.
 */
export const GATES: Record<string, [number, number]> = {
  /** Hero framing relaxes as the launch burn takes over. */
  heroFade: [section("hero").hold[1], section("launch").range[1]],
  /** Hero DOM overlay lifts away slightly sooner than the camera settles. */
  heroOverlayFade: [section("hero").hold[0] + 0.4 * SCREEN, section("hero").hold[1]],
  /** Pad wobble dies out as the rocket clears the tower. */
  launchWobble: [section("hero").range[1], section("launch").hold[1]],
  /** Skill cards arm just before the corridor. */
  skillCorridor: [section("skills").range[0] - 0.6 * SCREEN, section("skills").range[0] + 0.2 * SCREEN],
  /**
   * …and are struck once the corridor is behind you. Without this the last
   * cards hang in frame through the patent belt, because the camera never
   * travels far enough past them for the distance fade alone to clear them.
   */
  skillCorridorOut: [section("skills").range[1], section("patents").hold[0]],
  /** The gas giant's ring and atmosphere warm up on the run in. */
  projectsRingReveal: [section("patents").hold[1], section("projects").hold[0]],
  /** The sun's halo swells across the last third of the voyage. */
  sunSwell: [section("projects").hold[0], section("contact").hold[0]],
};

/** Shared tilt for the projects ring plane + orbiting cards. */
export const PROJECTS_RING_TILT = new THREE.Euler(0.45, 0, 0.08);

/* ------------------------------------------------------------------ */
/* Keyframed paths                                                     */
/* ------------------------------------------------------------------ */

type CamKey = {
  p: number;
  pos: [number, number, number];
  tgt: [number, number, number];
  fov: number;
};

const CAMERA_KEYS: CamKey[] = [
  { p: 0.0, pos: [0, 0.4, 10], tgt: [0, 0.7, 0], fov: 45 },
  { p: 0.06, pos: [0, 0.7, 9.2], tgt: [0, 0.7, 0], fov: 46 },
  { p: 0.1, pos: [0, 2.4, 7.8], tgt: [0, 0.6, -5], fov: 50 },
  { p: 0.16, pos: [0, 1.6, 1.5], tgt: [0, 0.2, -16], fov: 55 },
  { p: 0.22, pos: [-5, 2.5, -36], tgt: [-17, 4, -62], fov: 55 },
  { p: 0.29, pos: [-3, 2.5, -64], tgt: [-22, 5, -82], fov: 52 },
  { p: 0.35, pos: [2, 1.5, -78], tgt: [-13, 2, -95], fov: 52 },
  { p: 0.41, pos: [4, 0.5, -92], tgt: [-8, 1.5, -108], fov: 52 },
  { p: 0.46, pos: [3, -1, -104], tgt: [11, -2, -129], fov: 52 },
  { p: 0.52, pos: [8.5, -2, -135], tgt: [7, -1.5, -152], fov: 52 },
  // Patent belt: the camera hangs back off the corridor exit and watches the
  // rocket thread the monolith field, drifting up as the belt tilts past.
  { p: 0.56, pos: [9.5, -1, -138], tgt: [6, 0.5, -155], fov: 50 },
  { p: 0.6, pos: [10.5, 1.5, -140], tgt: [6, 1, -158], fov: 48 },
  { p: 0.645, pos: [16, 9, -142], tgt: [-4, -3, -186], fov: 50 },
  { p: 0.735, pos: [32, 8, -157], tgt: [-4, -2, -186], fov: 48 },
  { p: 0.81, pos: [16, 3, -197], tgt: [14, 5, -231], fov: 50 },
  { p: 0.9, pos: [10, 3.5, -215], tgt: [36, 10, -262], fov: 46 },
  { p: 1.0, pos: [13, 4.5, -226], tgt: [36, 10, -262], fov: 44 },
];

type RocketKey = { p: number; pos: [number, number, number] };

/** Rocket path — stays ahead of the camera, threads past the landmarks. */
const ROCKET_KEYS: RocketKey[] = [
  { p: 0.0, pos: [0, 0, 0] },
  { p: 0.08, pos: [0, 0.3, -0.5] },
  { p: 0.16, pos: [0, -0.3, -11] },
  { p: 0.22, pos: [-10, 2.5, -52] },
  { p: 0.29, pos: [-9, 3, -74] },
  // Work section: swing wide left, under the station — keeps the rocket
  // out from behind the experience panel on the right half of the screen
  { p: 0.32, pos: [-13, 0.5, -80] },
  { p: 0.35, pos: [-13, -2.5, -88] },
  { p: 0.41, pos: [-10, -3.5, -102] },
  { p: 0.46, pos: [6, -2.8, -115] },
  { p: 0.52, pos: [7.5, -2, -146] },
  // Patent belt: thread the monolith field on a shallow climb, close enough
  // that the slabs sweep past the camera on both sides.
  { p: 0.56, pos: [7, -1, -151] },
  { p: 0.6, pos: [5.5, 0.8, -156] },
  { p: 0.645, pos: [6, 2, -160] },
  { p: 0.735, pos: [14, 4, -174] },
  { p: 0.81, pos: [15, 4, -213] },
  { p: 0.86, pos: [17.5, 5.5, -234] },
  // Final ram: reach the sun's surface (IMPACT_POINT) right as the blast
  // ignites, then keep plunging deeper while the sun consumes the wreck.
  { p: 0.89, pos: [24.7, 8.2, -256] },
  { p: 1.0, pos: [26.8, 8.7, -259.5] },
];

/* ------------------------------------------------------------------ */
/* Sampling helpers                                                    */
/* ------------------------------------------------------------------ */

function buildCurve(keys: { p: number; pos: [number, number, number] }[]) {
  const pts = keys.map((k) => new THREE.Vector3(...k.pos));
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
  const stops = keys.map((k) => k.p);
  return { curve, stops };
}

const camPosCurve = buildCurve(CAMERA_KEYS);
const camTgtCurve = buildCurve(
  CAMERA_KEYS.map((k) => ({ p: k.p, pos: k.tgt }))
);
const rocketCurve = buildCurve(ROCKET_KEYS);

/** Map progress -> curve parameter u, honouring non-uniform key spacing. */
function progressToU(p: number, stops: number[]): number {
  const n = stops.length;
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  for (let i = 0; i < n - 1; i++) {
    if (clamped <= stops[i + 1]) {
      const t = (clamped - stops[i]) / (stops[i + 1] - stops[i]);
      return (i + t) / (n - 1);
    }
  }
  return 1;
}

/* ------------------------------------------------------------------ */
/* Projects orbit — a full lap around the planet so every project card */
/* sweeps past the camera while the section scrolls.                   */
/* ------------------------------------------------------------------ */

const ORBIT_START = 0.655;
const ORBIT_END = 0.8;
const ORBIT_THETA0 = 1.14; // aligned with the keyframed entry position
const ORBIT_CAM_RADIUS = 56; // far enough that planet + ring + cards all frame
const ORBIT_CAM_HEIGHT = 11; // above the ring plane, in ring-local space
const ORBIT_ROCKET_RADIUS = 27; // just outside the outer card lane
const ORBIT_ROCKET_HEIGHT = 1.4; // in ring-plane local space
const ORBIT_LEAD = 0.22; // rocket runs ahead of the camera (radians)

const _orb = new THREE.Vector3();
const _orbDir = new THREE.Vector3();

/**
 * 0 outside the projects-lap window, 1 fully inside, eased at both edges.
 * Exported so the orbiting cards can enlarge themselves while the camera
 * is lapping the planet.
 *
 * Takes RAW progress — callers all live in raw space; the conversion to the
 * flight clock happens here so there is exactly one definition of the window.
 */
export function projectsOrbitBlend(raw: number): number {
  const p = flightProgress(raw);
  return (
    THREE.MathUtils.smoothstep(p, ORBIT_START, ORBIT_START + 0.025) *
    (1 - THREE.MathUtils.smoothstep(p, ORBIT_END - 0.035, ORBIT_END))
  );
}

/** Angle around the ring for a given RAW progress. */
function orbitTheta(raw: number): number {
  const t = THREE.MathUtils.clamp(
    (flightProgress(raw) - ORBIT_START) / (ORBIT_END - ORBIT_START),
    0,
    1
  );
  return ORBIT_THETA0 + t * Math.PI * 2;
}

/**
 * Sample the camera path. Writes into outPos/outTgt, returns fov.
 * Takes RAW progress and converts to the flight clock internally, so the
 * dwell plateaus apply to everything the camera does.
 */
export function sampleCamera(
  raw: number,
  outPos: THREE.Vector3,
  outTgt: THREE.Vector3
): number {
  const p = flightProgress(raw);
  camPosCurve.curve.getPoint(progressToU(p, camPosCurve.stops), outPos);
  camTgtCurve.curve.getPoint(progressToU(p, camTgtCurve.stops), outTgt);

  // Projects lap: camera rides the ring plane (elevated), coplanar with
  // the rocket and cards — constant framing, no edge-on moment.
  const ob = projectsOrbitBlend(raw);
  if (ob > 0) {
    const th = orbitTheta(raw);
    _orb
      .set(
        Math.cos(th) * ORBIT_CAM_RADIUS,
        ORBIT_CAM_HEIGHT,
        Math.sin(th) * ORBIT_CAM_RADIUS
      )
      .applyEuler(PROJECTS_RING_TILT)
      .add(PROJECTS_PLANET.position);
    outPos.lerp(_orb, ob);
    outTgt.lerp(PROJECTS_PLANET.position, ob);
  }

  // fov: linear between keys
  const keys = CAMERA_KEYS;
  let fov = keys[keys.length - 1].fov;
  for (let i = 0; i < keys.length - 1; i++) {
    if (p <= keys[i + 1].p) {
      const t = THREE.MathUtils.clamp(
        (p - keys[i].p) / (keys[i + 1].p - keys[i].p),
        0,
        1
      );
      fov = THREE.MathUtils.lerp(keys[i].fov, keys[i + 1].fov, t);
      break;
    }
  }
  return fov;
}

/* ------------------------------------------------------------------ */
/* Screen-space placement                                              */
/* ------------------------------------------------------------------ */

const _pFwd = new THREE.Vector3();
const _pRight = new THREE.Vector3();
const _pUp = new THREE.Vector3();
const _pPos = new THREE.Vector3();
const _pTgt = new THREE.Vector3();
const _WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * Inverse projection: the world point that appears at normalised screen
 * position `(ndcX, ndcY)` — where (0,0) is centre and ±1 the edges — at
 * `dist` units in front of the camera, at raw progress `raw`.
 *
 * Placement has to be aspect-aware. `fov` is *vertical*, so a portrait phone
 * keeps the same vertical framing and crops hard horizontally: at a 16-unit
 * viewing distance the usable half-width is roughly 3 world units on a phone
 * against 11 on a desktop. Objects laid out by hand for one shape end up in
 * the frame corners — or entirely off-screen — on the other.
 *
 * Used at runtime by the patent belt and offline by `scripts/` to verify
 * framing, so the check and the scene share one implementation.
 */
export function placeInView(
  raw: number,
  ndcX: number,
  ndcY: number,
  dist: number,
  aspect: number,
  out = new THREE.Vector3()
): THREE.Vector3 {
  const fov = sampleCamera(raw, _pPos, _pTgt);
  _pFwd.copy(_pTgt).sub(_pPos).normalize();
  _pRight.crossVectors(_pFwd, _WORLD_UP).normalize();
  _pUp.crossVectors(_pRight, _pFwd).normalize();

  const halfV = dist * Math.tan(THREE.MathUtils.degToRad(fov) / 2);
  const halfH = halfV * aspect;

  return out
    .copy(_pPos)
    .addScaledVector(_pFwd, dist)
    .addScaledVector(_pRight, ndcX * halfH)
    .addScaledVector(_pUp, ndcY * halfV);
}

/** Half-extents in NDC of an object `w`×`h` world units at `dist`. */
export function ndcExtent(
  raw: number,
  w: number,
  h: number,
  dist: number,
  aspect: number
): { hw: number; hh: number } {
  const fov = sampleCamera(raw, _pPos, _pTgt);
  const halfV = dist * Math.tan(THREE.MathUtils.degToRad(fov) / 2);
  return { hw: w / 2 / (halfV * aspect), hh: h / 2 / halfV };
}

const UP = new THREE.Vector3(0, 1, 0);
const _ahead = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _qPitch = new THREE.Quaternion();
const _qFace = new THREE.Quaternion();
const _qBank = new THREE.Quaternion();

/**
 * Sample the rocket. Writes position + orientation, returns thrust ∈ [0,1].
 * Orientation convention: the rocket model's nose points along +Y in local
 * space; this quaternion rotates local +Y onto the direction of travel.
 * During the hero the rocket stands vertical (identity-ish, gentle idle
 * motion should be layered on top by the component).
 */
export function sampleRocket(
  raw: number,
  outPos: THREE.Vector3,
  outQuat: THREE.Quaternion
): number {
  const p = flightProgress(raw);
  const u = progressToU(p, rocketCurve.stops);
  rocketCurve.curve.getPoint(u, outPos);

  // Direction of travel from the curve tangent
  rocketCurve.curve.getTangent(Math.min(u, 0.9999), _dir);
  if (_dir.lengthSq() < 1e-6) _dir.set(0, 0, -1);
  _dir.normalize();

  // Projects lap: circle the ring plane just outside the card lanes,
  // running ahead of the camera so each card is flown past in turn.
  const ob = projectsOrbitBlend(raw);
  if (ob > 0) {
    const th = orbitTheta(raw) + ORBIT_LEAD;
    _orb
      .set(
        Math.cos(th) * ORBIT_ROCKET_RADIUS,
        ORBIT_ROCKET_HEIGHT,
        Math.sin(th) * ORBIT_ROCKET_RADIUS
      )
      .applyEuler(PROJECTS_RING_TILT)
      .add(PROJECTS_PLANET.position);
    outPos.lerp(_orb, ob);

    // Travel direction follows the circle's tangent
    _orbDir
      .set(-Math.sin(th), 0, Math.cos(th))
      .applyEuler(PROJECTS_RING_TILT)
      .normalize();
    _dir.lerp(_orbDir, ob).normalize();
  }

  // Blend from "standing vertical" (+Y) to "facing travel direction"
  // across the launch window.
  const pitchT = THREE.MathUtils.smoothstep(p, 0.07, 0.15);
  _qFace.setFromUnitVectors(UP, _dir);
  _qPitch.identity();
  outQuat.copy(_qPitch).slerp(_qFace, pitchT);

  // Bank into turns: roll around the travel axis by lateral curvature,
  // plus a steady lean into the circle while lapping the planet.
  const uAhead = Math.min(u + 0.012, 1);
  rocketCurve.curve.getTangent(uAhead, _ahead);
  // Lateral curvature = x-component of (ahead - dir); dot with (1,0,0)
  const lateral = _ahead.x - _dir.x;
  const bank =
    THREE.MathUtils.clamp(-lateral * 18, -0.7, 0.7) * pitchT * (1 - ob) -
    0.38 * ob;
  _qBank.setFromAxisAngle(UP, bank);
  outQuat.multiply(_qBank);

  // Thrust profile: cold on the pad, ignition through launch, cruise,
  // then a full-throttle kamikaze burn into the sun for the finale.
  const ignition = THREE.MathUtils.smoothstep(p, 0.08, 0.16);
  const burn = 1 + THREE.MathUtils.smoothstep(p, 0.88, 0.97) * 0.6;
  return ignition * burn;
}

/* ------------------------------------------------------------------ */
/* Section helpers                                                     */
/* ------------------------------------------------------------------ */

export function sectionAt(p: number): SectionId {
  for (const s of SECTIONS) {
    if (p <= s.range[1]) return s.id;
  }
  return "contact";
}

/** 0..1 progress within a section, clamped. */
export function sectionProgress(p: number, id: SectionId): number {
  const s = SECTIONS.find((x) => x.id === id)!;
  return THREE.MathUtils.clamp(
    (p - s.range[0]) / (s.range[1] - s.range[0]),
    0,
    1
  );
}

/**
 * Where a nav jump should land: the middle of the section's hold window, so
 * you arrive parked at the readable plateau rather than mid-approach with the
 * panel still fading in.
 */
export function sectionAnchor(id: SectionId): number {
  const s = SECTIONS.find((x) => x.id === id)!;
  if (id === "hero") return 0;
  return (s.hold[0] + s.hold[1]) / 2;
}

/** True while raw progress sits inside a section's readable plateau. */
export function inHold(p: number): boolean {
  const s = SECTIONS.find((x) => p >= x.hold[0] && p <= x.hold[1]);
  return Boolean(s);
}
