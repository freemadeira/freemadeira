import { locales } from "@freemadeira/i18n";
import { ogImage } from "@freemadeira/og";
import { ogSlug } from "@freemadeira/og/path";
import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro";

import logoSvg from "@/assets/logos/logo.svg?raw";
import { ogPages } from "@/data/og";
import { routes } from "@/i18n/routes";
import { m } from "@/paraglide/messages.js";

// The logo in the brand's sun and ink, as atlantis-logo.astro draws it.
const logo = logoSvg
  .replaceAll("#ffc800", "#ffcb05")
  .replaceAll("#292929", "#070405");

export const getStaticPaths = (() =>
  locales.flatMap((locale) =>
    (Object.keys(ogPages) as (keyof typeof ogPages)[]).map((route) => {
      const { photo, title } = ogPages[route];
      // The logo already says the site's name.
      const name = title({}, { locale }).replace(/ – Bitcoin Atlantis$/u, "");
      return {
        params: { path: ogSlug(routes[route][locale]) },
        props: {
          photo,
          title: route === "home" ? m.home_hero_title({}, { locale }) : name,
        },
      };
    })
  )) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

/** A page's social image, drawn when the site is built. */
export const GET: APIRoute<Props> = async ({ props: { photo, title } }) =>
  new Response(
    await ogImage({ logo, picture: photo ? { photo } : undefined, title }),
    { headers: { "Content-Type": "image/jpeg" } }
  );
