import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import {
  PROFILE,
  SKILLS,
  PROJECTS,
  PATENTS,
  SOCIAL_LINKS,
  SITE_URL,
} from "@/lib/data";
import { asset } from "@/lib/config";
import SeoContent from "@/components/dom/SeoContent";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const TITLE =
  "Sai Prashaanth — Solutions Architect | AI, Smart City, IoT & Digital Twins";
const DESCRIPTION =
  "Sai Prashaanth is a Solutions Architect at TrafficTech Gulf (Doha, Qatar) with 12 years in AI, Smart City and Industrial IoT — unified command & control centres, digital twins, LPWAN sensor fleets, edge AI vision and ESG platforms across India, the Gulf and Mauritius. Inventor on 4 patents. BITS Pilani M.Tech (IoT).";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s · ${PROFILE.name}`,
  },
  description: DESCRIPTION,
  applicationName: `${PROFILE.name} Portfolio`,
  authors: [{ name: PROFILE.name, url: SITE_URL }],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  category: "technology",
  keywords: [
    "Sai Prashaanth",
    "Sai Prashaanth portfolio",
    "Solutions Architect",
    "IoT Architect",
    "Smart City",
    "Industrial IoT",
    "Digital Twin",
    "Edge AI",
    "Computer Vision",
    "LoRaWAN",
    "NB-IoT",
    "ThingsBoard",
    "SCADA",
    "ESG Reporting",
    "Industry 4.0",
    "TrafficTech Gulf",
    "DigitalPetro",
    "BITS Pilani",
    "IoT architect Qatar",
    "smart city architect Doha",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    firstName: PROFILE.firstName,
    lastName: PROFILE.lastName,
    username: "ZephyrSai",
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: `${PROFILE.name} Portfolio`,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: { url: asset("/favicon.svg"), type: "image/svg+xml" },
    shortcut: asset("/favicon.svg"),
    apple: asset("/favicon.svg"),
  },
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#02010a",
  colorScheme: "dark",
};

/**
 * Rich, linked structured data (schema.org @graph). Answer engines and AI
 * crawlers use this to understand who Sai is, what he does, and what he has
 * built — the backbone of AEO / AI-SEO. Built from the same content data that
 * drives the site so it never drifts out of sync.
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PROFILE.name,
      givenName: PROFILE.firstName,
      familyName: PROFILE.lastName,
      jobTitle: PROFILE.role,
      description: PROFILE.bio,
      url: `${SITE_URL}/`,
      email: `mailto:${PROFILE.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Doha",
        addressCountry: "QA",
      },
      worksFor: {
        "@type": "Organization",
        name: "TrafficTech Gulf",
      },
      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: "Birla Institute of Technology and Science, Pilani (BITS Pilani)",
        },
        {
          "@type": "CollegeOrUniversity",
          name: "Nagarjuna Institute of Technology and Management Sciences (NITMS), Bengaluru",
        },
      ],
      hasOccupation: {
        "@type": "Occupation",
        name: PROFILE.role,
        occupationLocation: {
          "@type": "City",
          name: "Doha, Qatar",
        },
        skills: SKILLS.map((s) => s.items).join(" · "),
      },
      knowsAbout: [
        "Internet of Things (IoT)",
        "Industrial IoT",
        "Smart City architecture",
        "Digital Twins",
        "LoRaWAN",
        "NB-IoT",
        "Mesh networking",
        "MQTT",
        "BACnet",
        "Modbus",
        "SCADA",
        "OPC",
        "Embedded C",
        "Firmware over-the-air (OTA) updates",
        "Edge AI",
        "YOLO object detection",
        "OpenCV",
        "NVIDIA CUDA",
        "Federated learning",
        "Large Language Models",
        "Agentic workflows",
        "ThingsBoard",
        "Azure IoT",
        "Cumulocity IoT",
        "ESG reporting",
        "Carbon footprint analysis",
        "Smart water management",
        "Industry 4.0",
      ],
      sameAs: SOCIAL_LINKS.map((s) => s.href),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: `${PROFILE.name} Portfolio`,
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: `${SITE_URL}/`,
      name: TITLE,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#person` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#patents`,
      name: `Patents by ${PROFILE.name}`,
      numberOfItems: PATENTS.length,
      itemListElement: PATENTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          // schema.org has no Patent type; CreativeWork is the correct
          // supertype and is what Google's own examples use for filings.
          "@type": "CreativeWork",
          name: p.title,
          description: p.description,
          creativeWorkStatus: p.status,
          creator: { "@id": `${SITE_URL}/#person` },
          sourceOrganization: { "@type": "Organization", name: p.assignee },
          ...(p.number ? { identifier: p.number } : {}),
        },
      })),
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#projects`,
      name: `Projects by ${PROFILE.name}`,
      numberOfItems: PROJECTS.length,
      itemListElement: PROJECTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          name: p.title,
          headline: p.tagline,
          description: p.description,
          keywords: p.tags.join(", "),
          creator: { "@id": `${SITE_URL}/#person` },
          ...(p.link ? { url: p.link } : {}),
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrains.variable} antialiased`}
    >
      <body>
        {children}
        {/* Text alternative to the WebGL experience — full, semantic content
            for screen readers and for AI/search crawlers that don't run JS. */}
        <SeoContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
