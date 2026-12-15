import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(
    "User-agent: *\n" +
      (site && !import.meta.env.DEV
        ? "Allow: /\nSitemap: " + new URL("/sitemap.xml", site)
        : "Disallow: /"),
  );
