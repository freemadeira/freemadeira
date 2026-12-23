import type { Route } from "@/i18n/routes";
import { m } from "@/paraglide/messages.js";

/**
 * Each page's social image: its title, and a photo when one says it. The
 * waitlist has its own, drawn by hand (public/images).
 */
export const ogPages: Record<
  Exclude<Route, "waitlist">,
  { photo?: string; title: typeof m.home_title }
> = {
  artGallery: {
    photo: "src/assets/art-gallery/the-great-print.jpg",
    title: m.art_gallery_meta_title,
  },
  atlanticBazaar: { title: m.bazaar_meta_title },
  atlasMusicFestival: {
    photo: "src/assets/atlas-artists/theo-katzman.jpg",
    title: m.atlas_meta_title,
  },
  bemVindoAoBitcoin: {
    photo: "src/assets/bem-vindo-ao-bitcoin-banner.jpg",
    title: m.bem_vindo_meta_title,
  },
  bookCorner: { title: m.book_corner_meta_title },
  faq: { title: m.faq_meta_title },
  holecoiner: {
    photo: "src/assets/holecoiner-banner.jpg",
    title: m.holecoiner_meta_title,
  },
  home: { photo: "src/assets/madeira-film.jpg", title: m.home_title },
  kidsBlock: { title: m.kids_block_meta_title },
  layer3: { title: m.layer3_meta_title },
  megaPlebDinner: { title: m.mega_pleb_dinner_meta_title },
  photoGallery: { title: m.photo_gallery_meta_title },
  plan: { photo: "src/assets/quinta-magnolia.jpg", title: m.plan_meta_title },
  recap: { title: m.recap_meta_title },
  riseOfAtlantis: {
    photo: "src/assets/banner-rise-of-atlantis.jpg",
    title: m.rise_meta_title,
  },
  satelliteEvents: { title: m.satellite_events_meta_title },
  sketches: {
    photo: "src/assets/tim-lum-sketches/day1.jpg",
    title: m.sketches_meta_title,
  },
  speakers: { title: m.speakers_meta_title },
  timechain: { title: m.timechain_meta_title },
  venueMap: { photo: "src/assets/venue.jpg", title: m.venue_map_meta_title },
  why: { photo: "src/assets/madeira-why.jpg", title: m.why_meta_title },
};
