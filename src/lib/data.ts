import { SITE_URL } from "./config";

/**
 * Canonical origin, derived from the deployment config so it can never drift
 * from the base path the assets are served under. See `lib/config.ts`.
 */
export { SITE_URL };

/** Socials that aren't published yet stay null and are simply not rendered. */
export type SocialKey = "github" | "linkedin" | "academia";

export const PROFILE = {
  name: "Sai Prashaanth",
  firstName: "Sai",
  lastName: "Prashaanth",
  role: "Solutions Architect — AI, Smart City & IoT",
  shortRole: "Solutions Architect · AI · Smart City · IoT",
  status: "Solutions architect · currently building @ TrafficTech Gulf",
  taglines: [
    "turn cities into systems you can steer.",
    "wire the physical world into software.",
    "make infrastructure observable.",
    "ship IoT that survives the field.",
    "architect it, instrument it, prove it.",
  ],
  bio: "I architect AI, Smart City and Industrial IoT systems — 12 years spent taking infrastructure that was never meant to be connected and making it observable, controllable and predictive. Command centres, digital twins, LPWAN sensor fleets, edge vision and ESG platforms across India, the Gulf and Mauritius.",
  about: {
    lead: "I work at the seam between hardware and cloud. Most of what I build starts with equipment that predates the internet — SCADA panels, diesel generators, tunnel systems, fuel dispensers, water pumps — and ends as a live, queryable digital twin.",
    p2: "At TrafficTech Gulf I'm architecting Unified Command & Control Centres using AI computer vision for urban mobility and public safety, plus multi-tenant IoT middleware for Ashghal that lets Qatar's departments share infrastructure data instead of duplicating it.",
    p3: "I design for the field, not the demo: LPWAN where there's no coverage, mesh where there's no gateway, edge inference where there's no bandwidth, and OTA that won't brick a device 400 km from the nearest engineer.",
    credentials: [
      "M.Tech, Software Systems (IoT) — BITS Pilani",
      "B.E., Electronics & Communication — NITMS, Bengaluru",
      "4 patents — DigitalPetro (inventor / co-inventor)",
      "Intel Startup Idea 2016 · Intel Hackathon runner-up 2015",
      "Currently @ TrafficTech Gulf, Doha",
    ],
  },
  email: "saiprashaanth@outlook.com",
  location: "Doha, Qatar",
  // No résumé PDF is published: it carried a phone number, and the site
  // already states everything the résumé did. Email is the only contact route.
  siteUrl: `${SITE_URL}/`,
  socials: {
    github: "https://github.com/ZephyrSai",
    // TODO: paste your public profile URLs here to light these up in the
    // social rail, the contact panel and the schema.org `sameAs` block.
    linkedin: null,
    academia: null,
  } as Record<SocialKey, string | null>,
};

/** Socials that actually have a URL — everything renders off this. */
export const SOCIAL_LINKS = (
  Object.entries(PROFILE.socials) as [SocialKey, string | null][]
)
  .filter((entry): entry is [SocialKey, string] => Boolean(entry[1]))
  .map(([key, href]) => ({ key, href }));

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

export type Job = {
  company: string;
  /** Short label for the tab pill. */
  tab: string;
  title: string;
  range: string;
  location: string;
  blurb: string;
  points: string[];
};

export const EXPERIENCE: Job[] = [
  {
    company: "TrafficTech Gulf",
    tab: "TrafficTech",
    title: "Solutions Architect",
    range: "Aug 2025 — Present",
    location: "Doha, Qatar",
    blurb:
      "Architecting command-and-control for Qatar's urban mobility and public safety — AI computer vision, multi-tenant IoT middleware, and a predictive road-asset twin.",
    points: [
      "Architecting Unified Command & Control Centres (UCCC) using AI computer vision for urban mobility and public safety",
      "Designing multi-tenant IoT middleware for Ashghal so departments share infrastructure telemetry instead of duplicating it",
      "Building a revised, holistic ATMS 'Master of Masters' platform for Qatar's smart infrastructure",
      "RoadTwin AI — predictive road and roadside-asset management fusing 6D LiDAR surface scanning, acoustic sub-surface sensing and a vision-AI living digital twin",
      "Two-model AI methodology for the Ashghal PoC: a road-deterioration model with a correction factor validated against measured PCI, and an asset model trained on PM/CM/RM history",
      "Tender architecture across Lusail Smart City, Ashghal RMS & TMS, Aspire Zone ITSM, Woqod asset management and Dubai Mamzar Beach public WiFi",
    ],
  },
  {
    company: "ConnectSecure / Netalytics FZCO",
    tab: "ConnectSecure",
    title: "Head of IoT · Architect",
    range: "May 2023 — Jul 2025",
    location: "India · Dubai",
    blurb:
      "Owned IoT architecture and digital transformation — digital twins, AI-driven RFP management and ISO process alignment across the Gulf and India.",
    points: [
      "Led Industry 4.0 initiatives with Botnotch in Qatar and IoT deployments for DigitalPetro across India and Mauritius",
      "Dynamic Digital Twin for Qatar Foundation Central Plant 1/2 — drove vendor alignment, integrated Lenel and Pelco subsystems via .NET connectors, consolidated alerts and events over OPC, and exposed clean APIs into a Three.js twin",
      "Mall of Qatar tunnel digital twin — full PoC replica with vendor-agnostic integration into the tunnel's event-management and SCADA subsystems",
      "Smart City for PWD Ras Al Khaimah — transformed stormwater SCADA panels into web-accessible smart IoT control pulling from AllenBradley controllers over low-power edge devices",
      "LoRaWAN + MQTT bidirectional streetlight control, plus smart-city AQI and sewage monitoring PoCs for commercial buildings",
      "WhatsApp chatbot for citizen smart-city services, integrated with government systems over REST APIs",
      "Smart BTS monitoring for TowerVision and Indus Towers — converted Emerson/Delta BMS and PDUs into BACnet and MQTT devices on Cumulocity IoT, added diesel-generator control and edge-AI visual site monitoring",
      "Cloud FCC for DigitalPetro — hardware architecture for a novel dispenser authentication and data-collection system, streaming transactions to Azure IoT across IOCL, IOML and BPCL outlets nationwide",
      "ConnectSecure External Scan — external attack-surface assessment across client websites, APIs, networks and ports with real-time alerting",
      "Managed Informatica-based DB migrations for MoHRE Dubai and Oracle/Hive ETL for OmanLNG",
    ],
  },
  {
    company: "GSPL / Akshaya Patra",
    tab: "GSPL",
    title: "IoT Lead",
    range: "Oct 2018 — Apr 2023",
    location: "Bengaluru, India",
    blurb:
      "Led embedded hardware-software design and technology roadmaps — campus-scale water, power, vision and irrigation systems built to regulatory standard.",
    points: [
      "Led embedded hardware-software co-design, technology roadmaps and system requirements aligned to business and regulatory standards",
      "AI crowd and vehicle statistics — CCTV stream processing with YOLO and OpenCV on NVIDIA CUDA, driving footfall counts that directly informed large-scale cooking forecasts, surfaced through ThingsBoard dashboards",
      "Campus-wide smart water management — high-power pump control and LoRa pulse flow metering across a 10-acre site, integrated with ThingsBoard",
      "Smart power management for ISKCON Bengaluru — BMS over RS-485 interfacing Powerica DGs, legacy manual DGs and ATC switches / mechanical contactors",
      "Vehicle and parking management — FasTag stack plus Android devices tracking in-campus vehicle and driver movement with live parking statistics",
      "Smart irrigation for the HKNF Srirangapatna forest region — industrial pump starters and latching valves giving a 400-acre biodiversity project full irrigation autonomy and granular climate conditioning",
      "Forest outpost control for the Kadapa Forest Department — a LoRa mesh network for remote relay operation and distributed electrical panel management on heavy machinery",
    ],
  },
  {
    company: "Hashinclude Computech",
    tab: "Hashinclude",
    title: "Embedded Engineer",
    range: "Aug 2014 — Jul 2018",
    location: "Bengaluru, India",
    blurb:
      "Firmware, mechatronics and application-specific RPA — where the patents and the robots started.",
    points: [
      "Developed firmware and integrated services and applications for embedded devices",
      "Control system for a patented autonomous chapati/roti-cooking robot — sub-control modules driving servos, stepper motors and extrusion machinery",
      "AtomECG wireless frontend — WiFi connectivity for a 12-lead portable ECG, improving transmission bandwidth and reliability to a paired smartphone",
      "Collaborated on mechatronics design and application-specific robotic process automation",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export type Skill = {
  /** HUD module number, "01".."06" */
  num: string;
  name: string;
  items: string;
};

export const SKILLS: Skill[] = [
  { num: "01", name: "IoT & Connectivity", items: "LoRaWAN · NB-IoT · Mesh · MQTT" },
  { num: "02", name: "Embedded", items: "Embedded C · ESP32 · RS-485 · OTA" },
  { num: "03", name: "Edge AI & Vision", items: "YOLO · OpenCV · CUDA · Federated" },
  { num: "04", name: "GenAI & Agents", items: "LLMs · LangChain · N8N · RAG" },
  { num: "05", name: "Twins & SCADA", items: "ThingsBoard · OPC · BACnet · Three.js" },
  { num: "06", name: "Sustainability", items: "ESG · Smart Grid · Carbon · Water" },
];

/* ------------------------------------------------------------------ */
/* Patents                                                             */
/* ------------------------------------------------------------------ */

export type Patent = {
  id: string;
  /** Roman-ish HUD index shown on the monolith, "I".."IV" */
  mark: string;
  title: string;
  /**
   * Two or three words for the 3D plaque. The full `title` is unreadable at
   * the size a monolith occupies on a phone — the panel carries the real text.
   */
  short: string;
  role: "Inventor" | "Co-inventor";
  assignee: string;
  status: string;
  description: string;
  /**
   * TODO: fill in once you have them to hand — application / grant number,
   * jurisdiction and filing date. Left null so nothing false is published.
   */
  number: string | null;
  jurisdiction: string | null;
  filed: string | null;
};

export const PATENTS: Patent[] = [
  {
    id: "fcc-iot-device",
    mark: "I",
    title: "IoT device for Cloud FCC",
    short: "IoT Device",
    role: "Co-inventor",
    assignee: "DigitalPetro",
    status: "Filed",
    description:
      "The nozzle-level IoT unit behind a forecourt-controller-less fuel station: it captures every dispense transaction at the dispensing unit itself, then tracks, monitors, alerts and reconciles end-to-end retail outlet operations — so what a customer asked for and what was actually delivered are recorded independently of the dispenser.",
    number: null,
    jurisdiction: null,
    filed: null,
  },
  {
    id: "fcc-lora-architecture",
    mark: "II",
    title: "Cloud FCC architecture — forecourt local communication over LoRa",
    short: "LoRa Forecourt",
    role: "Co-inventor",
    assignee: "DigitalPetro",
    status: "Filed",
    description:
      "The system architecture that replaces the wired forecourt controller entirely: dispensing units, tank gauges and the site console talk over a local LoRa layer instead of trenched serial cabling, with the cloud as the reconciliation authority. Removes the single most expensive and failure-prone element of retrofitting an existing fuel station.",
    number: null,
    jurisdiction: null,
    filed: null,
  },
  {
    id: "fcc-firmware-architecture",
    mark: "III",
    title: "Firmware architecture for the IoT device",
    short: "Firmware Design",
    role: "Co-inventor",
    assignee: "DigitalPetro",
    status: "Filed",
    description:
      "The on-device firmware design — how transaction capture, protocol handling, local buffering and secure uplink are partitioned so a unit keeps recording and reconciling through network loss, power interruption and dispenser-side protocol variation across manufacturers.",
    number: null,
    jurisdiction: null,
    filed: null,
  },
  {
    id: "fcc-ota-mesh",
    mark: "IV",
    title: "Firmware OTA and mesh communication of local devices",
    short: "Mesh OTA",
    role: "Co-inventor",
    assignee: "DigitalPetro",
    status: "Filed",
    description:
      "A method for pushing firmware over the air to a mesh of local devices that have no direct internet path — updates propagate hop by hop through the forecourt mesh with rollback safety, so a nationwide fleet can be upgraded without sending an engineer to each of thousands of retail outlets.",
    number: null,
    jurisdiction: null,
    filed: null,
  },
];

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

/**
 * Category drives the orbital lane the card flies in:
 * flagship = inner lane, labs = middle, play = outer.
 */
export type ProjectCategory = "flagship" | "labs" | "play";

export type Project = {
  id: string;
  category: ProjectCategory;
  title: string;
  meta: string;
  tagline: string;
  description: string;
  tags: string[];
  /** Gradient endpoints used to generate the orbiting card artwork. */
  colorA: string;
  colorB: string;
  /** External link (live demo / GitHub). Null = client work, no public link. */
  link: string | null;
  linkLabel?: string;
  featured?: boolean;
};

export const PROJECTS: Project[] = [
  /* ---------------- flagship: delivered client systems ---------------- */
  {
    id: "qf-digital-twin",
    category: "flagship",
    title: "Dynamic Digital Twin",
    meta: "Qatar Foundation · Central Plant 1/2",
    tagline: "A district plant, mirrored in the browser",
    description:
      "Drove vendor alignment and integration of Qatar Foundation's Central Plant 1/2 into a Dynamic Digital Twin. Lenel and Pelco subsystems were bridged through .NET connectors, alerts and events consolidated over OPC, and the whole stream normalised behind APIs feeding a Three.js twin.",
    tags: ["Digital Twin", "OPC", "Lenel", "Pelco", "Three.js"],
    colorA: "#6d28d9",
    colorB: "#22d3ee",
    link: null,
    featured: true,
  },
  {
    id: "uccc-ashghal",
    category: "flagship",
    title: "Unified Command & Control",
    meta: "TrafficTech Gulf · Ashghal",
    tagline: "One pane of glass over a country's roads",
    description:
      "AI computer vision for urban mobility and public safety, sitting on multi-tenant IoT middleware that lets Qatar's departments share infrastructure telemetry rather than each building their own silo. Currently extending into an ATMS 'Master of Masters' platform.",
    tags: ["Computer Vision", "Multi-tenant IoT", "ATMS", "Smart City"],
    colorA: "#0ea5e9",
    colorB: "#a78bfa",
    link: null,
    featured: true,
  },
  {
    id: "rak-smart-city",
    category: "flagship",
    title: "Smart City — Ras Al Khaimah",
    meta: "PWD · UAE",
    tagline: "Stormwater SCADA, dragged onto the web",
    description:
      "Transformed existing stormwater SCADA panels into smart IoT control — digitised the screens for web access, pulled data from AllenBradley controllers via low-powered edge devices, upgraded streetlight panels to bidirectional LoRaWAN + MQTT control, and stood up AQI and sewage monitoring PoCs. Citizen services reached the public through a WhatsApp chatbot wired into government REST APIs.",
    tags: ["SCADA", "LoRaWAN", "MQTT", "AllenBradley", "Chatbot"],
    colorA: "#f59e0b",
    colorB: "#22d3ee",
    link: null,
    featured: true,
  },
  {
    id: "bts-monitoring",
    category: "flagship",
    title: "Smart BTS Monitoring",
    meta: "TowerNexus · TowerVision · Indus Towers",
    tagline: "Telecom towers that report their own health",
    description:
      "Digital monitoring PoC for telecom tower estates. Converted existing Emerson and Delta BMS and PDUs into BACnet and MQTT devices on Cumulocity IoT, brought manual diesel generators under IoT control for full site visibility, and deployed edge-AI devices for visual monitoring.",
    tags: ["BACnet", "MQTT", "Cumulocity", "Edge AI", "Telecom"],
    colorA: "#10b981",
    colorB: "#3b82f6",
    link: null,
  },
  {
    id: "cloud-fcc",
    category: "flagship",
    title: "Cloud FCC",
    meta: "DigitalPetro · 4 patents",
    tagline: "Fuel stations without a forecourt controller",
    description:
      "Hardware architecture for a novel authentication and data-collection approach for dispensing units — a local FCC-less / Cloud FCC system transmitting transaction data to Azure IoT. Deployed across IOCL, IOML and BPCL retail outlets nationwide. Also drove component procurement, assembly line and processing. The four patents in the belt behind you all come from this system.",
    tags: ["Azure IoT", "LoRa", "Embedded", "Patented"],
    colorA: "#ef4444",
    colorB: "#f59e0b",
    link: null,
    featured: true,
  },
  {
    id: "crowd-vision",
    category: "flagship",
    title: "AI Crowd & Vehicle Statistics",
    meta: "GSPL · Bengaluru",
    tagline: "Counting people so the kitchen knows what to cook",
    description:
      "CCTV stream processing with YOLO and OpenCV accelerated on NVIDIA CUDA, producing footfall statistics and crowd management signals that fed directly into large-scale cooking forecasts. Integrated with ThingsBoard for dashboards.",
    tags: ["YOLO", "OpenCV", "CUDA", "ThingsBoard"],
    colorA: "#e11d48",
    colorB: "#fbbf24",
    link: null,
  },
  {
    id: "smart-water",
    category: "flagship",
    title: "Smart Water Management",
    meta: "Akshaya Patra · Bengaluru",
    tagline: "10 acres of pumps and meters, autonomous",
    description:
      "Campus-wide water supply management controlling multiple high-power pumps and integrating LoRa pulse flow meters across a 10-acre site, with ThingsBoard for monitoring and control. Sister systems covered campus power (BMS over RS-485 across Powerica and manual DGs) and FasTag-based vehicle and parking tracking.",
    tags: ["LoRa", "ThingsBoard", "RS-485", "Pump Control"],
    colorA: "#0891b2",
    colorB: "#84cc16",
    link: null,
  },

  /* ---------------- labs: hosted, open, clickable ---------------- */
  {
    id: "waha",
    category: "labs",
    title: "WĀHA · وَاحَة",
    meta: "King Salman Park, Riyadh · 3D pitch",
    tagline: "An ops room for the world's largest urban park",
    description:
      "Interactive 3D pitch deck for a unified smart-park management platform covering King Salman Park's 17.2 km². Includes a live command slide where alerts stream in, crews dispatch to faults in 3D, trivial faults auto-fix, and the camera toggles between 2D plan and 3D orbit views.",
    tags: ["Three.js", "Smart Park", "Command Centre", "Riyadh"],
    colorA: "#d97706",
    colorB: "#65a30d",
    link: "https://zephyrsai.github.io/ksp-smartpark-pitch/",
    linkLabel: "Open the deck",
    featured: true,
  },
  {
    id: "roadtwin",
    category: "labs",
    title: "RoadTwin AI",
    meta: "Traffic Tech · predictive asset management",
    tagline: "Roads that predict their own decay",
    description:
      "Interactive 19-slide platform walkthrough for AI-powered road and roadside-asset management — 6D LiDAR surface scanning, acoustic and vibration sub-surface sensing, and a vision-AI living digital twin, fused into deterioration models and budget-optimised maintenance decisions. Ships with a 40-slide Ashghal PoC proposal.",
    tags: ["LiDAR", "Predictive AI", "Digital Twin", "Pavement"],
    colorA: "#334155",
    colorB: "#38bdf8",
    link: "https://zephyrsai.github.io/roadtwin-ai/",
    linkLabel: "Open the deck",
  },
  {
    id: "esg-walkthrough",
    category: "labs",
    title: "Behind ESG Ratings",
    meta: "371 parameters · interactive walkthrough",
    tagline: "Every ESG datapoint, mapped to how you capture it",
    description:
      "371 ESG parameters mapped across Environmental, Social and Governance pillars — each tagged with the disclosure standards that require it and the capture method that supports it (SCADA/IoT, digital-twin computation, AI document ingestion, enterprise integration or consultant review). Includes interactive recreations of the OECD 2025 findings and a reference card for ESRS, IFRS S1/S2, GHG Protocol, GRI, SASB, TCFD, TNFD and more.",
    tags: ["ESG", "ESRS", "Data Schema", "Sustainability"],
    colorA: "#047857",
    colorB: "#a3e635",
    link: "https://zephyrsai.github.io/ESG-Walkthrough/",
    linkLabel: "Explore the walkthrough",
    featured: true,
  },
  {
    id: "smart-city-ht",
    category: "labs",
    title: "Smart City Digital Twin",
    meta: "HT Graph3dView · PoC",
    tagline: "A city you can drag, drill into and re-wire",
    description:
      "Full-screen 3D city with map tiles composited as ground texture, zoom-aware tile reload, selectable buildings with telemetry dashboards, RBAC roles, OBJ/MTL and FBX asset import, editable layouts, a drawn road-path network, and a live-alert glass rail.",
    tags: ["Digital Twin", "3D", "RBAC", "Telemetry"],
    colorA: "#1d4ed8",
    colorB: "#22d3ee",
    link: "https://zephyrsai.github.io/Smart_City_HT/",
    linkLabel: "Open the twin",
  },
  {
    id: "opot",
    category: "labs",
    title: "OPOT",
    meta: "Project visualiser · token exchange",
    tagline: "One place, one tree, one token",
    description:
      "Project visualiser built around a tree-token exchange model — a browser-native way to see a programme's structure and the value moving through it.",
    tags: ["Visualisation", "Tokens", "Web"],
    colorA: "#15803d",
    colorB: "#facc15",
    link: "https://zephyrsai.github.io/OPOT/",
    linkLabel: "Open OPOT",
  },
  {
    id: "traffic-counter",
    category: "labs",
    title: "Lane Analytics Pipeline",
    meta: "YOLO11 · ByteTrack",
    tagline: "Roundabouts, counted lane by lane",
    description:
      "Modular vehicle detection and multi-stage lane analytics over video files or live streams. YOLO11 inference (PyTorch or TFLite, optional CUDA half-precision), ByteTrack identity tracking, interactive lane and ROI definition with persistent YAML configs, and staged counting for straight, turn, far-turn, U-turn and reverse movements.",
    tags: ["YOLO11", "ByteTrack", "Python", "CUDA"],
    colorA: "#b91c1c",
    colorB: "#fb923c",
    link: "https://github.com/ZephyrSai/roundabout_traffic_counter",
    linkLabel: "View on GitHub",
  },
  {
    id: "boulevard-world",
    category: "labs",
    title: "Boulevard World Traffic Ops",
    meta: "Riyadh · 6,824 OSM segments",
    tagline: "Offline-capable traffic operations for a live venue",
    description:
      "Traffic operations platform over real OpenStreetMap geometry for Boulevard World, Riyadh — 6,824 road segments, ~28,500 nodes and ~51,700 directed routing edges. Operators mark live conditions, apply restrictions, compute traffic-aware routes, and run event simulations with incidents, demand forecasting, KPI charts and alternate-route generation.",
    tags: ["OSM", "Routing", "Leaflet", "Traffic"],
    colorA: "#7c3aed",
    colorB: "#f472b6",
    link: "https://zephyrsai.github.io/event_management/",
    linkLabel: "Open the platform",
  },

  /* ---------------- play: apps, toys, games ---------------- */
  {
    id: "blackhole",
    category: "play",
    title: "Into the Dark",
    meta: "WebGL · real-time gravitational lensing",
    tagline: "Fall through an event horizon, and out the other side",
    description:
      "A scroll-driven voyage into a black hole across 16 chapters. One real-time gravitational-lensing shader is the sky for the whole journey — bending a procedural starfield into Einstein rings, wrapping a simulated accretion disc over and under the shadow, and letting you plunge through the horizon. Ends on the information paradox, ER = EPR, white holes and wormholes. Every load is scored by a unique generative soundtrack.",
    tags: ["WebGL", "Shaders", "Physics", "Generative Audio"],
    colorA: "#020617",
    colorB: "#f97316",
    link: "https://zephyrsai.github.io/blackhole/",
    linkLabel: "Take the plunge",
    featured: true,
  },
  {
    id: "tesseract",
    category: "play",
    title: "Tesseract",
    meta: "Interactive 3D · inspired by Sagan",
    tagline: "From a point to the fourth dimension",
    description:
      "A 16-chapter climb through dimensions and spacetime, inspired by Carl Sagan's Cosmos. Drag a Flatlander across an infinite plane, push Sagan's apple through the page and watch the cross-sections bloom, fan stacked 2D slices into a solid, then grab a hypercube and rotate it through the fourth dimension.",
    tags: ["Three.js", "4D", "Interactive", "Education"],
    colorA: "#1e1b4b",
    colorB: "#818cf8",
    link: "https://zephyrsai.github.io/tesseract/",
    linkLabel: "Begin the journey",
  },
  {
    id: "autopad",
    category: "play",
    title: "AutoPad",
    meta: "macOS · Swift · menu bar",
    tagline: "Tap a rhythm, trigger anything",
    description:
      "Native macOS menu-bar app that fires actions from Option-held tap rhythms and drawn pointer gestures, captured through a Quartz session event tap. Triggers scope to a single app or anywhere; actions paste text, open apps and URLs, fire keyboard shortcuts, run shell scripts (including elevated) or play back macros.",
    tags: ["Swift", "SwiftUI", "AppKit", "macOS"],
    colorA: "#475569",
    colorB: "#f0abfc",
    link: "https://github.com/ZephyrSai/AutoPad",
    linkLabel: "View on GitHub",
  },
  {
    id: "rgb-strip-remote",
    category: "play",
    title: "RGB Strip Remote",
    meta: "Web Bluetooth · zero install",
    tagline: "Replace the vendor app with one HTML file",
    description:
      "Controls BanlanX / SP-series Bluetooth LED strips straight from the browser — no phone, no account, no internet. Drives many strips at once in sync, each keeping its own protocol and colour-order fix. Ships with an optional ESP32 hub build so Safari and iPhone can join too.",
    tags: ["Web Bluetooth", "ESP32", "Single file"],
    colorA: "#db2777",
    colorB: "#22d3ee",
    link: "https://zephyrsai.github.io/rgb-strip-remote/",
    linkLabel: "Open the remote",
  },
  {
    id: "network-interview",
    category: "play",
    title: "Network Architect Mock Interview",
    meta: "400 questions · 19 domains",
    tagline: "Adaptive prep for the Principal Architect jump",
    description:
      "Self-contained mock-interview engine for senior network engineers — BGP, VXLAN/EVPN, MPLS, SD-WAN, multi-vendor NGFW, NAC, Zero Trust and NetDevOps. Adaptive difficulty, practice and exam modes, detailed reasoning on every wrong answer, and a persistent mastery map that resurfaces what you missed.",
    tags: ["Networking", "Adaptive", "Single file"],
    colorA: "#0f766e",
    colorB: "#5eead4",
    link: "https://zephyrsai.github.io/network-architect-mock-interview/",
    linkLabel: "Start an interview",
  },
  {
    id: "spacebar",
    category: "play",
    title: "SpaceBar",
    meta: "Arcade · single-file canvas",
    tagline: "Orbit to orbit, on gravity assists",
    description:
      "Neon orbit-jump arcade game. Launch between orbits, build combo, gravity and fever, route through moving targets, and slingshot around planets, stars and rare black holes — with music-reactive visuals and replay moments for clean bend landings.",
    tags: ["Canvas", "Game", "Physics"],
    colorA: "#4c1d95",
    colorB: "#22d3ee",
    link: "https://zephyrsai.github.io/spacebarv2/",
    linkLabel: "Play it",
  },
  {
    id: "colorme",
    category: "play",
    title: "ColorMe",
    meta: "Browser coloring studio",
    tagline: "Upload an image, colour it in — or watch it paint itself",
    description:
      "Any image becomes an outline you can colour region by region, or hand to zen mode and watch it paint itself. Realistic pencil, crayon, watercolour, acrylic, oil and marker textures, synthesised brush-stroke sounds and an ambient drone — all client-side, no external assets.",
    tags: ["Canvas", "Generative Audio", "No build"],
    colorA: "#be185d",
    colorB: "#fde047",
    link: "https://zephyrsai.github.io/colorme/",
    linkLabel: "Start colouring",
  },
];

export const ARCHIVE_URL = "https://github.com/ZephyrSai";
