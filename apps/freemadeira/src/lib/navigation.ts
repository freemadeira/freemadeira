import { locales, toLocale } from "@freemadeira/i18n";
import type { Locale } from "@freemadeira/i18n";

import { links } from "@/data/organisation";
import { routes } from "@/i18n/routes";
import { m } from "@/paraglide/messages.js";

/**
 * A top-level header link: a quiet pill that fills on hover. Over the home
 * page's film the header sets --surface-2 to frosted white.
 */
export const menuItemClass =
  "inline-flex h-10 cursor-pointer items-center rounded-full px-3.5 text-[0.9375rem] font-medium transition-colors hover:bg-surface-2 aria-[current=page]:bg-surface-2";

export interface NavLink {
  href: string;
  label: string;
}

/** The header's links, shared by the desktop bar and the mobile menu. */
export function navigation(currentLocale: string | undefined) {
  const locale: Locale = toLocale(currentLocale);
  const t = { locale };
  return {
    about: {
      items: [
        { href: routes.about[locale], label: m.nav_free_madeira({}, t) },
        { href: routes.team[locale], label: m.nav_team({}, t) },
        { href: routes.partnerships[locale], label: m.nav_partnerships({}, t) },
        { href: routes.madeira[locale], label: m.nav_madeira({}, t) },
      ],
      label: m.nav_about({}, t),
    },
    apoio: { href: links.apoio[locale], label: m.nav_apoio({}, t) },
    bitcoinAtlantis: {
      href: links.bitcoinAtlantis,
      label: m.nav_bitcoin_atlantis({}, t),
    },
    blog: { href: routes.blog[locale], label: m.nav_blog({}, t) },
    learn: { href: links.learn, label: m.nav_learn({}, t) },
    otherLocale: locales.find((other) => other !== locale) ?? locale,
    shop: { href: links.shop, label: m.nav_shop({}, t) },
  };
}
