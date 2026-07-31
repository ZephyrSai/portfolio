import { renderOgImage } from "@/lib/og";

/** Baked at build time — required by `output: "export"`. */
export const dynamic = "force-static";


export { alt, contentType, size } from "@/lib/og";

export default function Image() {
  return renderOgImage();
}
