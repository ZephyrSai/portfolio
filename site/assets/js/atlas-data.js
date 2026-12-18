/* The project atlas: every project placed on the layer it lives on.
   d = domain, y = year, w = where (employer, client or personal), t = one plain line, f = featured (taller building).
   Plain descriptions; prototypes and tests are labelled as such. */

export const DOMAINS = [
  { id: "vision", name: "Vision & edge AI", hue: "d-vision" },
  { id: "sports", name: "Sports analytics", hue: "d-sports" },
  { id: "genai", name: "Generative AI", hue: "d-genai" },
  { id: "twins", name: "Twins, BMS & SCADA", hue: "d-twins" },
  { id: "iot", name: "IoT & embedded", hue: "d-iot" },
  { id: "tools", name: "Tools & apps", hue: "d-tools" },
];

export const PROJECTS = [
  // L1 Silicon & firmware
  { n: "Cloud FCC device", l: 1, d: "iot", y: "2023–25", w: "DigitalPetro via ConnectSecure", t: "Forecourt IoT device that authenticates and reads fuel dispensers; four patent applications.", f: 1 },
  { n: "Cooking robot controls", l: 1, d: "iot", y: "2014–18", w: "Hashinclude", t: "Servo, stepper and extrusion controllers for an autonomous roti-cooking robot." },
  { n: "AtomECG Wi-Fi front end", l: 1, d: "iot", y: "2014–18", w: "Hashinclude", t: "Wireless link for a portable 12-lead ECG streaming to a phone." },
  { n: "PLC Studio runtime", l: 1, d: "iot", y: "2026", w: "Personal", t: "Bytecode PLC runtime on ESP32, programmed from the browser in Ladder, ST or Blockly.", f: 1 },
  { n: "Bluetooth light bridge", l: 1, d: "twins", y: "2025–26", w: "TrafficTech Gulf", t: "ESP32 firmware driving Bluetooth floodlights from a building-management twin." },
  { n: "cuda2metal", l: 1, d: "tools", y: "2026", w: "Open source", t: "Ports CUDA kernels to Apple Metal and checks the GPU against the CPU.", f: 1, href: "https://github.com/ZephyrSai/cuda2metal" },

  // L2 Devices & field networks
  { n: "LoRa forecourt network", l: 2, d: "iot", y: "2023–25", w: "DigitalPetro via ConnectSecure", t: "Dispensers on a local LoRa mesh, replacing the forecourt controller box." },
  { n: "Smart BTS monitoring", l: 2, d: "twins", y: "2023–25", w: "TowerVision, Indus Towers", t: "Tower BMS and PDUs on BACnet and MQTT; platform later acquired by Indus.", f: 1 },
  { n: "Stormwater SCADA online", l: 2, d: "twins", y: "2023–25", w: "PWD Ras Al Khaimah", t: "Allen-Bradley stormwater panels opened for bidirectional web control.", f: 1 },
  { n: "LoRaWAN streetlights", l: 2, d: "iot", y: "2023–25", w: "Smart-city PoC", t: "Bidirectional streetlight control over LoRaWAN and MQTT." },
  { n: "Campus water & power", l: 2, d: "iot", y: "2018–23", w: "Akshaya Patra, ISKCON", t: "Pump control, flow metering and an RS-485 generator BMS on ThingsBoard." },
  { n: "400-acre irrigation", l: 2, d: "iot", y: "2018–23", w: "HKNF", t: "Industrial pumps and latching valves automated across a biodiversity project." },
  { n: "Forest outpost mesh", l: 2, d: "iot", y: "2018–23", w: "Kadapa Forest Department", t: "LoRa mesh for remote relays and electrical panels at forest outposts." },
  { n: "Campus vehicle tracking", l: 2, d: "iot", y: "2018–23", w: "Akshaya Patra", t: "FASTag and Android tracking of vehicles and drivers on campus." },
  { n: "Multi-court live streaming", l: 2, d: "sports", y: "2026", w: "Vismaya for Fan4ever", t: "Court cameras to YouTube with live score overlays on hardware video encoding.", f: 1 },
  { n: "Court audio tuner", l: 2, d: "sports", y: "2026", w: "Open source", t: "Browser workbench for tuning live-stream noise suppression.", href: "https://zephyrsai.github.io/court-audio-tuner/" },

  // L3 Edge inference
  { n: "32-camera edge appliance", l: 3, d: "vision", y: "2026", w: "Vismaya", t: "Mini PC with an M.2 AI accelerator; 32 streams held full frame rate in soak tests.", f: 1 },
  { n: "Edge AI benchmark suites", l: 3, d: "vision", y: "2026", w: "Open source", t: "Checks YOLO really runs on Rockchip, Qualcomm, Intel and AMD accelerators.", href: "https://github.com/ZephyrSai/rockchip_yolo" },
  { n: "Crowd & vehicle analytics", l: 3, d: "vision", y: "2018–23", w: "Akshaya Patra", t: "CCTV footfall counts on CUDA feeding kitchen production planning.", f: 1 },
  { n: "Padel ball tracker", l: 3, d: "sports", y: "2026", w: "Vismaya, prototype", t: "Self-teaching ball finder using flight physics and racket sound." },
  { n: "Badminton court tracking", l: 3, d: "sports", y: "2026", w: "Vismaya for Fan4ever", t: "Court calibration, player and shuttle tracking from one broadcast camera.", f: 1 },
  { n: "Site-safety PPE study", l: 3, d: "vision", y: "2026", w: "Vismaya", t: "Detector selection for hard hats and coveralls against hand-labelled CCTV." },
  { n: "Parking-violation engine", l: 3, d: "vision", y: "2025–26", w: "TrafficTech Gulf", t: "Segmentation plus per-bay geometry; passed all 14 acceptance scenarios." },
  { n: "Packaging text detector", l: 3, d: "vision", y: "2025–26", w: "TrafficTech Gulf", t: "Fine-tuned detector for printed codes on industrial packaging." },
  { n: "Wildlife trail-cam detector", l: 3, d: "vision", y: "2026", w: "Personal", t: "Animal detection on the Apple Neural Engine with species prompts and a geofence." },
  { n: "Attendance camera on AMD GPU", l: 3, d: "vision", y: "2026", w: "Vismaya", t: "Face recognition and people counting moved from CPU to a Radeon iGPU." },
  { n: "Roundabout traffic counter", l: 3, d: "vision", y: "2025–26", w: "Open source", t: "YOLO-based vehicle counts per roundabout arm.", href: "https://github.com/ZephyrSai/roundabout_traffic_counter" },
  { n: "Multi-camera visitor counter", l: 3, d: "vision", y: "2025", w: "Open source", t: "Visitor counts across several cameras at a venue." },

  // L4 Platforms & data
  { n: "TenderIQ platform", l: 4, d: "genai", y: "2026", w: "Vismaya", t: "Internal tender-response platform with SSO, API gateway and audit log.", f: 1 },
  { n: "Gate-access AI pipeline", l: 4, d: "vision", y: "2026", w: "Vismaya, benchmark branch", t: "Memory and latency work on a gate face-recognition pipeline." },
  { n: "Qatar Foundation plant twin", l: 4, d: "twins", y: "2023–25", w: "ConnectSecure", t: "Central Plant 1/2 twin joining Lenel, Pelco and OPC alarms.", f: 1 },
  { n: "Mall of Qatar tunnel twin", l: 4, d: "twins", y: "2023–25", w: "ConnectSecure", t: "Twin PoC over the tunnel's SCADA and event systems." },
  { n: "Doha transport twin", l: 4, d: "twins", y: "2026", w: "Integration work", t: "CesiumJS city twin with ANPR and incident scenarios, made light to load." },
  { n: "Unified command centres", l: 4, d: "twins", y: "2025–26", w: "TrafficTech Gulf", t: "UCCC architecture joining video analytics, IoT and incidents.", f: 1 },
  { n: "Ashghal IoT middleware", l: 4, d: "iot", y: "2025–26", w: "TrafficTech Gulf", t: "Multi-tenant telemetry shared across departments." },
  { n: "ATMS master of masters", l: 4, d: "twins", y: "2025–26", w: "TrafficTech Gulf", t: "Revised architecture for a traffic-management integration platform." },
  { n: "Match & passport analytics", l: 4, d: "sports", y: "2026", w: "Vismaya for Fan4ever, prototype", t: "Player ratings, match statistics and a player passport, as working prototypes." },
  { n: "Port Network Studio", l: 4, d: "tools", y: "2026", w: "Open source", t: "Network and CCTV design in the browser with Visio import and export.", href: "https://zephyrsai.github.io/network-studio/" },
  { n: "ESG walkthrough", l: 4, d: "tools", y: "2026", w: "Open source", t: "A guided look at what sits behind ESG ratings.", href: "https://zephyrsai.github.io/ESG-Walkthrough/" },

  // L5 AI reasoning
  { n: "TenderIQ drafting", l: 5, d: "genai", y: "2026", w: "Vismaya", t: "Reads clause by clause, drafts in the house style, audits its own coverage.", f: 1 },
  { n: "Tender document extraction", l: 5, d: "genai", y: "2026", w: "Vismaya", t: "394 pages of tender PDFs into one checked compliance workbook." },
  { n: "AI-driven RFP management", l: 5, d: "genai", y: "2023–25", w: "ConnectSecure", t: "Requirement and response tracking for bids." },
  { n: "Live win probability", l: 5, d: "sports", y: "2026", w: "Vismaya, prototype", t: "Updates each player's chance of winning after every rally." },
  { n: "Shot classification", l: 5, d: "sports", y: "2026", w: "Vismaya, prototype", t: "Readable pose and flight rules for badminton shot types." },
  { n: "On-prem LLM sizing", l: 5, d: "genai", y: "2026", w: "Vismaya", t: "Architecture and GPU sizing for a large self-hosted model." },
  { n: "Dev-team AI skills", l: 5, d: "genai", y: "2026", w: "Vismaya", t: "Agent skills for pre-release checks and UI QA, built from 659 real bug reports." },
  { n: "Apatani translator", l: 5, d: "tools", y: "2026", w: "Open source", t: "Translator for the Apatani language with 20+ others.", href: "https://zephyrsai.github.io/apatani-translator/" },

  // L6 A person decides
  { n: "Tournament ops assistant", l: 6, d: "sports", y: "2026", w: "Vismaya for Fan4ever", t: "Organisers ask in plain words; every change is approved and read back.", f: 1 },
  { n: "BMS command centre", l: 6, d: "twins", y: "2025–26", w: "TrafficTech Gulf", t: "Act on lights and sensors from a 3D model of the campus.", f: 1 },
  { n: "Cirrus", l: 6, d: "tools", y: "2026", w: "Open source", t: "A Finder for iCloud on Mac, Windows, iPhone and iPad.", href: "https://zephyrsai.github.io/Cirrus/" },
  { n: "EQBar", l: 6, d: "tools", y: "2026", w: "Open source", t: "Menu-bar equaliser with AutoEQ and per-app volume.", href: "https://zephyrsai.github.io/EQBar/" },
  { n: "DisplayBar", l: 6, d: "tools", y: "2026", w: "Open source", t: "Display power, brightness and virtual screens from the menu bar.", href: "https://zephyrsai.github.io/DisplayBar/" },
  { n: "Horologium", l: 6, d: "tools", y: "2026", w: "Open source", t: "Interactive atlas of mechanical watch movements.", href: "https://zephyrsai.github.io/horologium/" },
  { n: "Into the Dark", l: 6, d: "tools", y: "2026", w: "Open source", t: "WebGL voyage into a black hole with real-time lensing.", href: "https://zephyrsai.github.io/blackhole/" },
  { n: "Network architect interview", l: 6, d: "tools", y: "2026", w: "Open source", t: "400 questions for engineers stepping up to principal architect.", href: "https://zephyrsai.github.io/network-architect-mock-interview/" },
];
