import type { Route } from "@/i18n/routes";
import { m } from "@/paraglide/messages.js";

/** Each page's social image: its title, and a photo when one says it. */
export const ogPages: Record<
  Route,
  { photo?: string; title: typeof m.about_title }
> = {
  about: {
    photo: "src/assets/images/education-goals.jpg",
    title: m.about_hero_title,
  },
  blog: { title: m.blog_title },
  diplomaBitcoin: { title: m.diploma_title },
  home: {
    photo: "src/assets/images/madeira-carousel/madeira-mountain-sea.jpg",
    title: m.home_hero_title,
  },
  madeira: {
    photo: "src/assets/images/madeira-carousel/madeira-funchal.jpg",
    title: m.madeira_title,
  },
  newsletter: { title: m.newsletter_title },
  partnerships: {
    photo: "src/assets/images/partnership-cta-image.jpg",
    title: m.partnerships_title,
  },
  team: { title: m.team_page_title },
};
