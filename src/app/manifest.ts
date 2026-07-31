import { asset } from "@/lib/config";
import type { MetadataRoute } from "next";

/** Baked at build time — required by `output: "export"`. */
export const dynamic = "force-static";


export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sai Prashaanth — Solutions Architect, AI · Smart City · IoT",
    short_name: "Sai Prashaanth",
    description:
      "Portfolio of Sai Prashaanth, a Solutions Architect building AI, Smart City and Industrial IoT systems — command centres, digital twins, LPWAN fleets and ESG platforms.",
    start_url: asset("/") || "/",
    display: "standalone",
    background_color: "#02010a",
    theme_color: "#02010a",
    lang: "en",
    categories: ["portfolio", "technology", "productivity"],
    icons: [
      {
        src: asset("/favicon.svg"),
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
