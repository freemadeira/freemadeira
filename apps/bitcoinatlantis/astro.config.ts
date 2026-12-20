import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import { defaultLocale, legacyRedirects, locales } from "@freemadeira/i18n";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";

import { routes } from "./src/i18n/routes";

// /waitlist is the link shared on social media, and src/pages/waitlist.ts
// sends each visitor to their language's page: it isn't an old English path.
const redirects = Object.fromEntries(
  Object.entries(legacyRedirects(routes)).filter(
    ([from]) => from !== "/waitlist"
  )
);

export default defineConfig({
  adapter: vercel(),
  env: {
    // Read at runtime by the waitlist endpoint; set them in Vercel.
    schema: {
      // Listmonk on the VPS, and the UUIDs of the waitlist's list per language.
      LISTMONK_URL: envField.string({
        access: "secret",
        context: "server",
        optional: true,
      }),
      LISTMONK_WAITLIST_EN: envField.string({
        access: "secret",
        context: "server",
        optional: true,
      }),
      LISTMONK_WAITLIST_PT: envField.string({
        access: "secret",
        context: "server",
        optional: true,
      }),
    },
  },
  i18n: {
    defaultLocale,
    locales: [...locales],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [react()],
  redirects,
  server: { port: 4322 },
  site: "https://bitcoinatlantis.com",
  vite: {
    plugins: [
      tailwindcss(),
      paraglideVitePlugin({
        outdir: "./src/paraglide",
        project: "./project.inlang",
      }),
    ],
  },
});
