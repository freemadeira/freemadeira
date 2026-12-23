import { locales } from "@freemadeira/i18n";
import { ogImage } from "@freemadeira/og";
import { ogSlug } from "@freemadeira/og/path";
import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro";

import logo from "@/assets/logo-horizontal.svg?raw";
import { illustrationName } from "@/components/illustrations";
import { PAGES } from "@/data";
import { guidePath, routes } from "@/i18n/routes";
import { m } from "@/paraglide/messages.js";

const drawings = import.meta.glob<string>("@/assets/illustrations/*.svg", {
  eager: true,
  import: "default",
  query: "?raw",
});

/** An illustration in one ink, as .apoio-art draws it (global.css). */
function drawing(slug: string) {
  const name = illustrationName(slug);
  const [, svg] =
    Object.entries(drawings).find(([file]) => file.endsWith(`/${name}.svg`)) ??
    [];
  if (!svg) {
    throw new Error(`No illustration called ${name}`);
  }
  return svg
    .replaceAll(
      /fill="(?:white|#ffffff|#fff3ed|#ffe4d4|#fffef7|#fbf7f0|#e6e6e7)"/giu,
      'fill="none"'
    )
    .replaceAll(
      /fill="(?:#fe6939|#ffcb05|#bb713b|#e0bf91|#2fd89d)"/giu,
      'fill="#090506" fill-opacity="0.16"'
    );
}

const image = (path: string, title: string, slug: string, site: string) => ({
  params: { path: ogSlug(path) },
  props: { site, slug, title },
});

export const getStaticPaths = (() => {
  const guide = m.site_title({}, { locale: "pt" });
  return [
    ...locales.flatMap((locale) => {
      const t = { locale };
      const site = m.site_title({}, t);
      return [
        image(
          routes.home[locale],
          m.home_headline({}, t),
          "dar-a-conhecer-o-negocio",
          site
        ),
        image(routes.flyer[locale], m.flyer_title({}, t), "folheto", site),
      ];
    }),
    ...PAGES.map(({ slug, title }) =>
      image(guidePath(slug), title, slug, guide)
    ),
    image(
      guidePath("perguntas-frequentes"),
      m.faq_title({}, { locale: "pt" }),
      "faq",
      guide
    ),
  ];
}) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

/** A page's social image, drawn when the site is built. */
export const GET: APIRoute<Props> = async ({ props: { site, slug, title } }) =>
  new Response(
    await ogImage({ logo, picture: { drawing: drawing(slug) }, site, title }),
    { headers: { "Content-Type": "image/jpeg" } }
  );
