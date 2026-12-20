import { preferredLocale } from "@freemadeira/i18n";
import type { APIRoute } from "astro";

import { routes } from "@/i18n/routes";

export const prerender = false;

/**
 * bitcoinatlantis.com/waitlist is the one link shared on social media. It
 * sends each visitor to the waitlist in their browser's language: Portuguese
 * if it prefers Portuguese, English otherwise, since most of the audience
 * reads English. The query (utm_* tags) goes along. Not cached, as the answer
 * differs from one visitor to the next.
 */
export const GET: APIRoute = ({ request, url }) => {
  const locale = preferredLocale(request.headers.get("accept-language"), "en");
  return new Response(null, {
    headers: {
      "Cache-Control": "private, no-store",
      Location: routes.waitlist[locale] + url.search,
      Vary: "Accept-Language",
    },
    status: 302,
  });
};
