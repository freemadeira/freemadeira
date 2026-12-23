import { sitemap } from "@freemadeira/i18n/sitemap";
import type { APIRoute } from "astro";

import { PAGES } from "@/data";
import { guidePath, routes } from "@/i18n/routes";

/** Every page, from the routes map; public/robots.txt points here. */
export const GET: APIRoute = ({ site, url }) =>
  new Response(
    sitemap(
      [
        ...Object.values(routes),
        ...PAGES.map(({ slug }) => ({ pt: guidePath(slug) })),
        { pt: guidePath("perguntas-frequentes") },
      ],
      site ?? url
    ),
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    }
  );
