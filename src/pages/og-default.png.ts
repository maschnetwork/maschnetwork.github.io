import { renderOgCard } from "~/utils/og";
import { siteConfig } from "~/settings";

// Default OG card for every non-post page (home, blog, work, about, imprint),
// in the same layout "A" as the per-post cards. Posts get /og/<id>.png.
export async function GET() {
  const png = await renderOgCard({
    label: "BLOG",
    title: siteConfig.title,
    description: siteConfig.og.tagline,
  });

  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
}
