import type { NextConfig } from "next";

/**
 * Static export, so the whole site can be served from GitHub Pages.
 *
 * Every route in this project is already static (no server rendering, no API
 * routes, no dynamic params), so `output: "export"` costs nothing and produces
 * a plain `out/` directory of HTML + assets.
 *
 * `NEXT_PUBLIC_BASE_PATH` is empty for local dev and root deployments, and
 * `/portfolio` when served from a GitHub Pages *project* page. It must match
 * the value `lib/config.ts` uses to prefix `/public` asset paths — see the
 * note there about why the 3D assets need explicit handling.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Without this the exported HTML references /_next/… at the domain root and
  // every JS chunk 404s under a project path.
  assetPrefix: basePath || undefined,
  // Pages has no image optimiser to call.
  images: { unoptimized: true },
  // Emit `route/index.html` so paths resolve without a server rewriting them.
  trailingSlash: true,
};

export default nextConfig;
