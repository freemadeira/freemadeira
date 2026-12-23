import { defaultLocale, locales } from "./index.ts";
import type { LocalizedPaths } from "./index.ts";

function alternate(hreflang: string, href: string) {
  return `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`;
}

/**
 * A site's sitemap: every page in every locale it exists in, each listing its
 * translations as the pages' own hreflang links do.
 */
export function sitemap(
  pages: Partial<LocalizedPaths>[],
  site: string | URL
): string {
  const urls = pages.flatMap((paths) => {
    const translations = locales.flatMap((locale) => {
      const path = paths[locale];
      return path === undefined
        ? []
        : [{ href: new URL(path, site).href, locale }];
    });
    const alternates = translations.map(({ href, locale }) =>
      alternate(locale, href)
    );
    const fallback = translations.find(
      ({ locale }) => locale === defaultLocale
    );
    if (fallback) {
      alternates.push(alternate("x-default", fallback.href));
    }
    return translations.map(
      ({ href }) =>
        `<url><loc>${href}</loc>${translations.length > 1 ? alternates.join("") : ""}</url>`
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}
