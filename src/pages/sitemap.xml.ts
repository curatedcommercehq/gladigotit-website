import type { APIRoute } from "astro";
import { paths } from "../catalog";
export const GET: APIRoute = ({ site }) =>
  new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      (site && !import.meta.env.DEV
        ? paths
            .filter(
              (p) =>
                !["saved", "404", "privacy", "terms", "disclosure"].includes(p),
            )
            .map(
              (p) =>
                "<url><loc>" +
                new URL(p ? "/" + p + "/" : "/", site) +
                "</loc></url>",
            )
            .join("")
        : "") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
