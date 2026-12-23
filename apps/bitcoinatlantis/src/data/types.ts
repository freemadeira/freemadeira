import type { ImageMetadata } from "astro";

/** Someone shown with a photo: a speaker, author, artist or team member. */
export interface Person {
  bio?: string;
  company?: string;
  image: ImageMetadata;
  name: string;
  nostr?: string;
  role?: string;
  title?: string;
  twitter?: string;
}

/** A sponsor, partner or merchant, linked by its logo. */
export interface Logo {
  logo: ImageMetadata;
  /**
   * On dark pages logos turn white (logo-mono in global.css). A logo drawn as
   * a filled box would turn into a blank one: it is inverted in grey instead.
   */
  mono?: "invert";
  name: string;
  /** Scales the logo against the others in its row, to even out their weight. */
  sizeMultiplier?: number;
  url?: string;
}
