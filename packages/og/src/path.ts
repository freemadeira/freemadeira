/** The path param of a page's social image, for getStaticPaths. */
export function ogSlug(pagePath: string): string {
  return pagePath.replaceAll(/^\/|\/$/gu, "") || "index";
}

/**
 * Where a page's social image is: at the page's own path, under /og.
 * "/" is /og/index.jpg, "/en" is /og/en.jpg, "/sobre" is /og/sobre.jpg.
 */
export function ogPath(pagePath: string): string {
  return `/og/${ogSlug(pagePath)}.jpg`;
}
