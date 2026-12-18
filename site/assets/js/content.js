/* All site content. Every figure is a measured result; `how` says how it was measured.
   Writing rules: plain titles, no em dashes. */

export const PERSON = {
  name: "Sai Prashaanth",
  role: "AI Solutions Architect",
  now: "AI & Innovations Lead, Vismaya Infotech",
  place: "Doha, Qatar",
  email: "saiprashaanth@outlook.com",
  github: "https://github.com/ZephyrSai",
  paper: "https://ieeexplore.ieee.org/abstract/document/11693878",
};

/* The six layers every signal can cross, bottom to top. */
export const LAYERS = [
  { n: 1, name: "Silicon & firmware", form: "wave", hue: "l1", blurb: "Microcontrollers, accelerators and the code closest to the metal." },
  { n: 2, name: "Devices & field networks", form: "bytes", hue: "l2", blurb: "Cameras, PLCs, BMS points and the protocols that carry them." },
  { n: 3, name: "Edge inference", form: "frame", hue: "l3", blurb: "Models running next to the sensor, on NPUs, GPUs and AI cards." },
  { n: 4, name: "Platforms & data", form: "rows", hue: "l4", blurb: "Pipelines, twins, databases and the services teams build on." },
  { n: 5, name: "AI reasoning", form: "tokens", hue: "l5", blurb: "Models that classify, predict, read and draft." },
  { n: 6, name: "A person decides", form: "decision", hue: "l6", blurb: "The screen, the alert or the approval where someone acts." },
];

/* Each signal enters at one layer and climbs. Each hop is a real project. */
export const SIGNALS = [
  {
    id: "camera",
    label: "A camera frame",
    short: "Camera",
    tag: "frame 07:42:13",
    intro: "One frame from a gate camera, from the AI card that reads it to the operator who acts on it.",
    hops: [
      {
        layer: 1,
        title: "Keep the AI card stable at full speed",
        project: "Edge AI appliance (test build)",
        org: "Vismaya",
        body: "An M.2 AI accelerator kept resetting at 600–800 MHz. A build capped at half its compute let it run at 800 MHz without a single reset.",
        metrics: [
          { v: "0", l: "resets in 191,000 frames at 800 MHz", how: "5-minute soak of the card alone at 703 fps, same 3.8 objects per frame as the uncapped build." },
          { v: "703 fps", l: "sustained by the card alone", how: "YOLO26 on Axelera Metis M.2, compute-capped build, 5 minutes." },
        ],
        tags: ["Axelera Metis", "YOLO26", "Voyager SDK"],
      },
      {
        layer: 2,
        title: "Bring 32 cameras into one box",
        project: "Edge AI appliance (test build)",
        org: "Vismaya",
        body: "Thirty-two RTSP streams land on a single AMD mini PC with one AI card, decoded and fed to the detector without dropping frames.",
        metrics: [
          { v: "15.0 fps", l: "on every one of 32 streams", how: "32 × 720p 15 fps RTSP cameras, 10-minute soak; p95 delay 32 ms, card at 82 °C and 37 W." },
        ],
        tags: ["RTSP", "GStreamer", "720p15"],
      },
      {
        layer: 3,
        title: "Run the detector at the edge",
        project: "Edge AI appliance (test build)",
        org: "Vismaya",
        body: "Moving image resizing onto the integrated GPU and capping the card's compute lifted the whole pipeline. The same videos ran on two other edge chips for comparison.",
        metrics: [
          { v: "425 → 653 fps", l: "full pipeline throughput", how: "Same 720p files, before and after the compute-capped 800 MHz build, with OpenCL preprocessing." },
          { v: "367 / 158 / 105", l: "fps: AI card vs Jetson Orin Nano vs Radeon 780M", how: "YOLO26n, maximum total fps on full 1080p video pipelines; Jetson used TensorRT FP16 and hardware decode." },
        ],
        tags: ["OpenCL", "TensorRT", "ROCm"],
      },
      {
        layer: 4,
        title: "Match faces and keep memory flat",
        project: "Gate-access AI pipeline (benchmark branch)",
        org: "Vismaya",
        body: "A performance branch for a gate-access platform: copy only the crops that matter, pre-rank face candidates, and vectorise gallery matching.",
        metrics: [
          { v: "21×", l: "less person-crop memory per gate", how: "506 MB to 24 MB held by crop buffers (8 tracks × 10 crops, 1080p). A/B benchmark on an M4 Pro." },
          { v: "819×", l: "faster face-gallery matching at 10,000 people", how: "107.34 ms to 0.13 ms per match, identical results (difference ≤ 6e-8)." },
          { v: "3.3×", l: "faster face finalisation", how: "134.92 ms to 40.70 ms per person on CPU by scoring the top 3 of 10 crops." },
        ],
        tags: ["ArcFace", "ONNX Runtime", "NumPy"],
      },
      {
        layer: 5,
        title: "Pick the model on evidence",
        project: "Site-safety (PPE) study",
        org: "Vismaya",
        body: "Detectors were scored against hand-labelled CCTV before any was chosen. A large vision-language tracker was tested and turned down.",
        metrics: [
          { v: "F1 0.899", l: "edge model at 44 ms per frame", how: "YOLO26m on 12 hand-labelled frames with 88 people; the server model reached F1 0.928." },
          { v: "0.27 vs 0.57", l: "tracking score: 51M-parameter VLM vs YOLO26n", how: "IDF1 on the same clip; the VLM ran at 13 fps, YOLO26n at 63 fps on CPU." },
        ],
        tags: ["YOLO26", "RF-DETR", "ByteTrack"],
      },
      {
        layer: 6,
        title: "The operator sees it",
        project: "Edge AI appliance (test build)",
        org: "Vismaya",
        body: "Detections become tracked events in PostgreSQL and reach the operator's screen. The AI advises; a person decides what happens at the gate.",
        metrics: [
          { v: "11 ms", l: "from picture to result", how: "Measured in the kit soak test on the 32-camera configuration." },
          { v: "1,370", l: "event rows per second, p95 ≤ 19 ms", how: "Tracking and alerting simulation at 36 cameras in 45-second steps, 2,400 events per minute." },
        ],
        tags: ["PostgreSQL", "OC-SORT", "Alerts"],
      },
    ],
  },
  {
    id: "shuttle",
    label: "A shuttle hit",
    short: "Sports",
    tag: "rally 12 · hit 4",
    intro: "One hit on a badminton or padel court, from the court camera to the coach's report and the organiser's console.",
    hops: [
      {
        layer: 2,
        title: "Get every court on air",
        project: "Fan4ever live streaming",
        org: "Vismaya for Fan4ever",
        body: "Court cameras go through hardware decode, the live score overlay and hardware encode, out to YouTube and a low-latency preview.",
        metrics: [
          { v: "8 → 19", l: "courts streamed live from one mini PC", how: "Software encoding was CPU-bound at 8; the hardware video engine (VA-API) ran 19 courts in real time from 15 fps cameras." },
          { v: "5.7 s → 0.2 s", l: "preview delay", how: "HLS replaced with WebRTC (WHEP), measured with a frame-stamp tool." },
        ],
        tags: ["GStreamer", "VA-API", "WebRTC", "MQTT"],
      },
      {
        layer: 3,
        title: "Find the ball",
        project: "Padel analytics (prototype)",
        org: "Vismaya",
        body: "The ball finder teaches itself on each match from flights that obey physics, and the racket's sound times each hit.",
        metrics: [
          { v: "92% vs 72%", l: "of visible balls found, against open-source TrackNetV3", how: "121 of 131 visible balls versus 94 of 131 for TrackNetV3 at its best setting, on one 26-minute international match." },
          { v: "6% → 92%", l: "of frames with the far player found", how: "Badminton, low camera; an extra zoomed pass on the far half (100% after gap filling)." },
        ],
        tags: ["PyTorch", "TrackNetV3", "YOLO pose", "Audio onsets"],
      },
      {
        layer: 4,
        title: "Store the match in megabytes",
        project: "Fan4ever court analytics",
        org: "Vismaya for Fan4ever",
        body: "The viewer plays the match from YouTube and draws the analysis on top, so only the analysis is stored. Cloud GPUs run it on demand.",
        metrics: [
          { v: "5.6 MB", l: "per 35-minute match instead of 190–280 MB of video", how: "Analysis file size against the source video for the same match." },
          { v: "US$0.20", l: "and 16 GPU-minutes per match", how: "34.9-minute match on a 24 GB serverless GPU; results identical on every GPU tried." },
        ],
        tags: ["RunPod", "Docker", "YouTube overlay"],
      },
      {
        layer: 5,
        title: "Read the rally and predict the match",
        project: "Fan4ever analytics (prototypes)",
        org: "Vismaya for Fan4ever",
        body: "Readable pose and flight rules classify each shot; a live model updates each player's chance of winning after every rally.",
        metrics: [
          { v: "41% → 73%", l: "shot-type accuracy on held-out rallies", how: "Five-fold cross-validation over 29 rallies and 167 hits; labels reviewed with AI assistance." },
          { v: "0.693 → 0.403", l: "log loss for live win probability", how: "Scored on held-out matches the model had not seen; a coin flip scores 0.693." },
        ],
        tags: ["Elo", "statsmodels", "pandas"],
      },
      {
        layer: 6,
        title: "The organiser decides",
        project: "Back-office AI assistant",
        org: "Vismaya for Fan4ever",
        body: "Tournament staff ask for moves, swaps, delays and results in plain words. Every change shows an approval card and is read back after it lands. Released to production in December 2026.",
        metrics: [
          { v: "38% → 74%", l: "correct answers before any AI call", how: "Rules-first routing on 328 unseen test messages; dead ends fell from 30% to 0%." },
        ],
        tags: ["Claude Haiku", "TypeScript", "Keycloak"],
      },
    ],
  },
  {
    id: "tender",
    label: "A tender PDF",
    short: "Tender",
    tag: "clause 14.2",
    intro: "A government tender arriving as a stack of PDFs, through TenderIQ to the bid team's decision.",
    hops: [
      {
        layer: 2,
        title: "Take in every page",
        project: "Tender document extraction",
        org: "Vismaya",
        body: "Thirteen tender PDFs become one compliance workbook, including sideways tables and Arabic, checked word by word.",
        metrics: [
          { v: "6,258", l: "rows from 394 pages, zero missing words", how: "Every English word checked against two independent PDF engines; reversed Arabic fixed." },
        ],
        tags: ["PDF parsing", "XLSX", "Arabic"],
      },
      {
        layer: 4,
        title: "A platform the bid team can trust",
        project: "TenderIQ",
        org: "Built alone at Vismaya",
        body: "Single sign-on, an API gateway, encrypted keys and an append-only audit log, with twelve model providers behind one interface.",
        metrics: [
          { v: "12", l: "model providers behind one interface", how: "Claude by default; others can be chosen per task. Answers are forced into fixed structures." },
          { v: "2,400+", l: "automated checks gate every release", how: "Offline checks plus server suites; every deploy compares all 47 tables row by row." },
        ],
        tags: ["Next.js", "Prisma", "WSO2", "Keycloak"],
      },
      {
        layer: 5,
        title: "Read, draft and audit",
        project: "TenderIQ",
        org: "Built alone at Vismaya",
        body: "It reads the tender clause by clause, follows the buyer's required structure, drafts in the company's style and template, then audits its own coverage.",
        metrics: [
          { v: "13.5 min", l: "and US$1.27 for a full response", how: "84-clause read, 30 suggestions, technical and commercial drafts and audit, from the run log." },
          { v: "93%", l: "technical coverage, scored by its own audit", how: "53 of 65 requirements covered and 7 partial on one tender; the team still reviews every pack." },
          { v: "10 → 3", l: "detected defects after pack-wide checks", how: "Automated consistency detectors on the same tender, before and after." },
        ],
        tags: ["Claude", "RAG", "Structured outputs"],
      },
      {
        layer: 6,
        title: "The bid team decides",
        project: "TenderIQ",
        org: "Built alone at Vismaya",
        body: "Every suggested fix can be kept or dropped, and work is assigned to named people. The team ships the pack.",
        metrics: [
          { v: "7", l: "real tenders run through it by the bid team", how: "Database count: 9 pursuits on 7 tenders by 5 internal users." },
        ],
        tags: ["Human review", "Audit log"],
      },
    ],
  },
  {
    id: "plant",
    label: "A building sensor",
    short: "BMS & SCADA",
    tag: "AHU-3 · supply temp",
    intro: "A point in a plant or building, from the controller through BMS and SCADA into a live digital twin.",
    hops: [
      {
        layer: 1,
        title: "Run the control logic",
        project: "PLC Studio",
        org: "Personal project",
        body: "A zero-install browser PLC: Ladder, Structured Text and Blockly compile to bytecode for a runtime on an ESP32, so logic changes never need a reflash.",
        metrics: [
          { v: "37 µs", l: "scan time on real hardware", how: "Three-language program (721 bytes) on an ESP32, with ladder power flow animating live from the board." },
          { v: "102", l: "scans per second with the Modbus bus dead", how: "Device I/O moved to the second core; scans held at 38–39 µs while every poll failed." },
        ],
        tags: ["ESP32", "IEC 61131-3", "Modbus", "WebAssembly"],
      },
      {
        layer: 2,
        title: "Speak the plant's protocols",
        project: "BMS, SCADA and tower monitoring",
        org: "ConnectSecure, GSPL",
        body: "Emerson and Delta BMS and PDUs brought onto BACnet and MQTT for TowerVision and Indus Towers; Allen-Bradley stormwater panels opened to the web for PWD Ras Al Khaimah.",
        metrics: [
          { v: "6", l: "field protocols integrated: BACnet, Modbus, OPC UA, Profibus, MQTT, LoRaWAN", how: "Across tower, stormwater, campus and plant projects, 2018–2025." },
        ],
        tags: ["BACnet", "OPC UA", "Profibus", "Cumulocity"],
      },
      {
        layer: 4,
        title: "Join the systems in one twin",
        project: "Dynamic digital twins",
        org: "Plant, tunnel and city twins",
        body: "Qatar Foundation's Central Plant 1/2 joined Lenel access control and Pelco video through .NET connectors and OPC alarms and events. The Mall of Qatar tunnel twin sat over its SCADA. A Doha transport twin was made light enough to load anywhere.",
        metrics: [
          { v: "82 → 36 MB", l: "published size of the Doha transport twin", how: "CesiumJS build; main bundle 410 to 279 KB gzipped, frames at 2–5 ms on an M4 Pro." },
        ],
        tags: ["OPC", "Lenel", "Pelco", "three.js", "CesiumJS"],
      },
      {
        layer: 6,
        title: "Act from the twin",
        project: "Smart-mosque BMS command centre",
        org: "TrafficTech Gulf",
        body: "Switches placed on the 3D model drive the real lights and read presence sensors over the local network and Bluetooth.",
        metrics: [
          { v: "14–174 ms", l: "from click to device response", how: "Presence sensor 14 ms, light 174 ms over the local network, warm." },
          { v: "97 → 5.6 MB", l: "3D model, 17× smaller", how: "Texture and mesh optimisation of the campus model." },
        ],
        tags: ["React Three Fiber", "Tuya LAN", "ESP32 BLE"],
      },
    ],
  },
  {
    id: "kernel",
    label: "A CUDA kernel",
    short: "GPU",
    tag: "saxpy<<<256,128>>>",
    intro: "A GPU kernel written for NVIDIA, translated to run on Apple silicon, and checked against the CPU.",
    hops: [
      {
        layer: 1,
        title: "Translate the kernel",
        project: "cuda2metal",
        org: "Open source (MIT)",
        body: "CUDA kernels become readable Metal shaders. Double precision, which Apple GPUs lack, is emulated exactly.",
        metrics: [
          { v: "bit-exact", l: "emulated double precision", how: "Compared bit for bit with CPU doubles; costs 11–60× single precision." },
        ],
        tags: ["Metal", "libclang", "Python"],
        link: { href: "https://github.com/ZephyrSai/cuda2metal", text: "github.com/ZephyrSai/cuda2metal" },
      },
      {
        layer: 4,
        title: "Make the host code just work",
        project: "cuda2metal",
        org: "Open source (MIT)",
        body: "A runtime gives the CPU and GPU the same address for memory, and covers the common parts of cuBLAS, cuFFT, cuRAND, Thrust and CUB.",
        metrics: [
          { v: "360 of 578", l: "public CUDA test programs build unchanged", how: "HeCBench, compile only; up from 319 in the first release." },
        ],
        tags: ["Unified memory", "cuBLAS", "Thrust"],
        link: { href: "https://github.com/ZephyrSai/cuda2metal", text: "github.com/ZephyrSai/cuda2metal" },
      },
      {
        layer: 6,
        title: "The developer checks the port",
        project: "cuda2metal",
        org: "Open source (MIT)",
        body: "The checker runs each kernel's original code on the CPU, compares it with the GPU, and points at the first value that differs.",
        metrics: [
          { v: "68", l: "automated tests, CI on GitHub", how: "Full suite on Apple silicon; four GPU-only tests skip on the hosted runner." },
        ],
        tags: ["CPU vs GPU check", "Safe mode"],
        link: { href: "https://github.com/ZephyrSai/cuda2metal", text: "github.com/ZephyrSai/cuda2metal" },
      },
    ],
  },
  {
    id: "fuel",
    label: "A fuel sale",
    short: "Patents",
    tag: "pump 4 · txn 4471",
    intro: "A sale at a fuel dispenser, from the patented forecourt device to the retailer's cloud. Where the patents came from.",
    hops: [
      {
        layer: 1,
        title: "Firmware on the dispenser",
        project: "Cloud FCC",
        org: "DigitalPetro, via ConnectSecure",
        body: "Hardware and firmware architecture for a device that authenticates and reads each dispensing unit, with over-the-air updates.",
        metrics: [
          { v: "4", l: "patents filed as inventor or co-inventor", how: "IoT device; LoRa forecourt communication; device firmware architecture; firmware OTA and mesh communication." },
        ],
        tags: ["Embedded C", "OTA", "Mesh"],
      },
      {
        layer: 2,
        title: "A LoRa forecourt network",
        project: "Cloud FCC",
        org: "DigitalPetro, via ConnectSecure",
        body: "Dispensers talk over a local LoRa network instead of a forecourt controller box, which removes the controller from the site.",
        metrics: [],
        tags: ["LoRa", "Mesh"],
      },
      {
        layer: 4,
        title: "Into the retailer's cloud",
        project: "Cloud FCC",
        org: "DigitalPetro, via ConnectSecure",
        body: "Transactions stream to Azure IoT. The system was deployed at IOCL, IOML and BPCL outlets across India.",
        metrics: [
          { v: "3", l: "national fuel retailers", how: "IOCL, IOML and BPCL retail outlets." },
        ],
        tags: ["Azure IoT"],
      },
    ],
  },
];

/* Career: each role spans the layers it worked in. */
export const CAREER = [
  { from: 2014.6, to: 2018.5, lo: 1, hi: 2, title: "Embedded Engineer", org: "Hashinclude Computech", place: "Bengaluru",
    dates: "Aug 2014 – Jul 2018", points: ["Control system for a patented autonomous roti-cooking robot", "Wi-Fi front end for AtomECG, a 12-lead portable ECG"] },
  { from: 2018.8, to: 2023.3, lo: 1, hi: 4, title: "IoT Lead", org: "GSPL / Akshaya Patra", place: "Bengaluru",
    dates: "Oct 2018 – Apr 2023", points: ["CCTV crowd analytics on CUDA feeding cooking forecasts", "Campus water, power and vehicle IoT; 400-acre irrigation automation"] },
  { from: 2023.4, to: 2025.5, lo: 1, hi: 4, title: "Head of Department, IoT", org: "ConnectSecure / Netalytics", place: "India and Dubai",
    dates: "May 2023 – Jul 2025", points: ["Qatar Foundation plant twin with Lenel and Pelco", "Stormwater SCADA for PWD Ras Al Khaimah", "Cloud FCC and four patents"] },
  { from: 2025.6, to: 2026.5, lo: 2, hi: 5, title: "Solutions Architect, AI & IoT", org: "TrafficTech Gulf", place: "Doha",
    dates: "Aug 2025 – Jul 2026", points: ["Unified command and control centres for Ashghal", "Parking-violation engine passing 14 of 14 scenarios", "3D BMS command centre"] },
  { from: 2026.5, to: 2027.0, lo: 1, hi: 6, title: "AI & Innovations Lead", org: "Vismaya Infotech", place: "Doha",
    dates: "Jul 2026 – now", points: ["TenderIQ, built alone", "32-camera edge AI box", "Fan4ever match analytics"] },
];

export const PAPER = {
  title: "Resource-Aware Distributed Edge Framework for Heterogeneous Video Analytics",
  authors: "Chandra Shekar RK, Sai Prashanth V, Lucy J. Gudino, Neena Goveas",
  venue: "IEEE ISNCC 2026 · Bristol, UK · 8–10 September 2026",
  doi: "10.1109/ISNCC70543.2026.11693878",
  href: "https://ieeexplore.ieee.org/abstract/document/11693878",
  summary: "Schedules video streams across mixed edge hardware (Raspberry Pi, Intel mini PCs, GPU desktops) by scoring each node's capability and each stream's motion, for an intrusion-detection system with YOLO and SSD, H.265, MQTT and ThingsBoard.",
};

export const PATENTS = [
  "IoT device for Cloud FCC",
  "Cloud FCC architecture: forecourt communication over LoRa",
  "Firmware architecture for the IoT device",
  "Firmware OTA and mesh communication of local devices",
];

export const AWARDS = ["Intel Startup Idea, 2016", "Intel Hackathon, runner-up, 2015", "M.Tech, Software Systems (IoT), BITS Pilani"];

/* Public work on GitHub. */
export const WORK = [
  { name: "cuda2metal", kind: "GPU tooling", text: "Port CUDA projects to Apple Metal, with a check that the GPU gets the same answers.", href: "https://github.com/ZephyrSai/cuda2metal" },
  { name: "Port Network Studio", kind: "Web app", text: "Network and CCTV design in the browser: Visio-style editing, IP and VLAN planning, PoE and failure-point analysis.", href: "https://zephyrsai.github.io/network-studio/" },
  { name: "Edge AI benchmarks", kind: "Edge AI", text: "YOLO11 and YOLO26 suites that confirm the model really runs on the Rockchip, Qualcomm, Intel or AMD accelerator.", href: "https://github.com/ZephyrSai/rockchip_yolo" },
  { name: "Cirrus", kind: "Native app", text: "A Finder for iCloud Drive and Photos on Mac, Windows, iPhone and iPad. Open source.", href: "https://zephyrsai.github.io/Cirrus/" },
  { name: "EQBar", kind: "Native app", text: "A lean macOS menu-bar equaliser with AutoEQ and per-app volume, at about 10 MB of memory.", href: "https://zephyrsai.github.io/EQBar/" },
  { name: "DisplayBar", kind: "Native app", text: "Turn displays off, set brightness and volume over DDC, and make virtual displays from the menu bar.", href: "https://zephyrsai.github.io/DisplayBar/" },
  { name: "Horologium", kind: "3D web", text: "An interactive atlas of mechanical watch movements with a live escapement simulation.", href: "https://zephyrsai.github.io/horologium/" },
  { name: "Into the Dark", kind: "3D web", text: "A WebGL voyage into a black hole with real-time gravitational lensing.", href: "https://zephyrsai.github.io/blackhole/" },
];
