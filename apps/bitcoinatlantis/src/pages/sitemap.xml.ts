import { sitemap } from "@freemadeira/i18n/sitemap";
import type { APIRoute } from "astro";

import { routes } from "@/i18n/routes";

/** Every page, from the routes map; public/robots.txt points here. */
export const GET: APIRoute = ({ site, url }) =>
  new Response(sitemap(Object.values(routes), site ?? url), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
