/**
 * Deployment configuration.
 *
 * The site is a **static export** so it can be served from GitHub Pages. When
 * hosted at a project path (`zephyrsai.github.io/portfolio`) every URL needs
 * that prefix.
 *
 * Next.js rewrites `basePath` into `<Link>`, `next/image` and its own `_next/*`
 * asset URLs automatically — but **not** into plain strings. This scene loads
 * ~20 textures, three GLB models and an HDRI through raw fetch paths
 * (`useTexture("/textures/…")`, `useGLTF("/models/…")`), none of which Next can
 * see. Without routing them through `asset()` they 404 under a project path and
 * the whole voyage renders as an empty black void.
 *
 * **Any new file added to `/public` must be referenced via `asset()`.**
 */

/** Path prefix the site is served under. Empty for a root deployment. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Origin the site is served from, without a trailing slash. */
export const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://zephyrsai.github.io";

/** Canonical origin including the base path. */
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;

/**
 * Prefix a `/public` path with the deployment base path.
 * Pass paths exactly as they sit in `/public`, e.g. `asset("/models/iss.glb")`.
 */
export function asset(path: string): string {
  return `${BASE_PATH}${path}`;
}
