import { locales } from "@freemadeira/i18n";
import { ogImage } from "@freemadeira/og";
import { ogSlug } from "@freemadeira/og/path";
import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro";

import logo from "@/assets/logo-horizontal.svg?raw";
import { ogPages } from "@/data/og";
import { routes } from "@/i18n/routes";
import type { Route } from "@/i18n/routes";

export const getStaticPaths = (() =>
  locales.flatMap((locale) =>
    (Object.keys(ogPages) as Route[]).map((route) => {
      const { photo, title } = ogPages[route];
      return {
        params: { path: ogSlug(routes[route][locale]) },
        props: { photo, title: title({}, { locale }) },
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
