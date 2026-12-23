/**
 * The heading scale, by its size on screen rather than by tag, so a heading
 * can be an h2 for the outline and still look like a page title. The sizes
 * are the brand's type utilities (@freemadeira/ui/brand.css): DM Sans 500 at
 * display sizes with −4% tracking, 550 for headings.
 */
export const heading = {
  /** A page's title. A long word breaks rather than widen the page. */
  h1: "text-h1 wrap-break-word hyphens-auto",
  /** A section's title. */
  h2: "text-h2",
  /** A block's title: a card, a feature, a dialog. */
  h3: "text-h3",
} as const;

export type HeadingSize = keyof typeof heading;

/** The page gutter around every section; the inner width varies. */
export const containerWrapper =
  "mx-auto w-full max-w-[1536px] px-5 sm:px-8 md:px-10 xl:px-14";
