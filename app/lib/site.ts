/**
 * Canonical site origin for metadata, Open Graph, robots.txt, and the sitemap.
 *
 * Do not derive this from VERCEL_URL: that value is the unique hostname of the
 * current deployment, so a production build can bake a preview host into
 * canonical tags, og:url, and sitemap entries.
 *
 * NEXT_PUBLIC_SITE_URL remains an explicit override (GitHub Pages sets it).
 * Otherwise every build uses the production custom domain.
 */
export const productionSiteOrigin = "https://dibyajyotisarangi.com";

export const siteOrigin = (
  process.env.NEXT_PUBLIC_SITE_URL ?? productionSiteOrigin
).replace(/\/$/, "");

export const siteUrl = new URL(siteOrigin);

export const siteRoutes = [
  "/",
  "/projects/battery-analytics",
  "/projects/soh-calculator",
  "/projects/bom-engineering-workspace",
  "/projects/ai-engineering-assistant",
  "/projects/multimodal-spectroscopic-systems",
  "/book",
];
