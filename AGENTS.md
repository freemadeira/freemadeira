# FREE Madeira websites and app

Monorepo for the websites and the app of FREE Madeira, a Bitcoin education and adoption organisation in Madeira: [freemadeira.org](https://freemadeira.org), [bitcoinatlantis.com](https://bitcoinatlantis.com), [apoio.freemadeira.org](https://apoio.freemadeira.org) and the FREE Madeira app.

## Layout

```
apps/freemadeira        freemadeira.org: Astro on Vercel
apps/bitcoinatlantis    bitcoinatlantis.com: Astro on Vercel
apps/apoio              apoio.freemadeira.org, the merchant guide: Astro on Vercel
apps/app                the FREE Madeira app: Expo on iOS, Android and the web (app.freemadeira.org, on Vercel)
packages/ui             shadcn/ui on Base UI, Tailwind v4 tokens, shared by every site
packages/i18n           locales and the localized-path types every site uses
packages/db             Drizzle schema, migrations and libSQL client for the read model
packages/blog           the blog's paths, queries and RSS feed, for every site
packages/tsconfig       shared tsconfig bases
services/indexer        Node service on the VPS: team relay → libSQL → Vercel revalidation
infra                   sqld for local development; production notes
```

## How content flows

There's no admin app here. Editors write blog posts, events, speakers and the programme in [freehub](https://github.com/freemadeira/freehub), the team's Nostr app, which saves them as signed events on the team relay. Each site's blog comes from a freehub project, linked by configuration on both sides (freehub's `websites`, the indexer's `SITES`): the project's members may publish, and its viewers only read.

1. The indexer subscribes to the relay, drops events from npubs that aren't members of the site's project, and writes what's left to libSQL (sqld on the Hetzner VPS in Germany, run by Coolify).
2. It then asks Vercel to revalidate the pages that changed.
3. Pages are cached on Vercel's CDN, so visitors almost never wait on the database, and the sites stay up while the VPS is down.

The relay is the source of truth. libSQL is a read model: dropping it and replaying the relay rebuilds it. All sites share one database, and rows carry their `site`.

## Commands

Run from the root:

```bash
pnpm install
pnpm dev          # every app and service; or pnpm --filter freemadeira dev
pnpm build        # every app
pnpm typecheck    # tsc for packages and the app, astro check for the sites
pnpm test         # node --test for packages, services and the app's pure modules
pnpm check        # oxlint and oxfmt, through ultracite
pnpm fix          # the same, fixing what it can
```

Dev ports: freemadeira 4321, bitcoinatlantis 4322, apoio 4323, indexer 3000, app 8081 (Metro).

There are no git hooks: run `pnpm fix` before committing, and CI runs `pnpm check`.

## Conventions

- **Dependencies.** Versions used by more than one package live in the `catalog` in `pnpm-workspace.yaml`; reference them as `"catalog:"`. pnpm won't install a release younger than a day (`minimumReleaseAge`): pick the previous version rather than excluding it. New packages with install scripts must be listed under `allowBuilds`.
- **TypeScript.** Packages, services and the app use TypeScript 7. The Astro apps use 6 (`catalog:astro`), because `astro check` needs the JS API that 7 dropped. Expo only checks that `typescript` is installed, so the app excludes it from Expo's version check.
- **Internal packages** export their TypeScript source; there is no build step. Import with the `.ts` extension inside packages, so Node can run the indexer without a build.
- **Tests** use Node's test runner: `*.test.ts` next to the code, run by `node --test` with no build.
- **File names** are kebab-case, `.astro` files too (`base-layout.astro`, `home.astro`).
- **Formatting.** oxfmt doesn't read `.astro` files; the Astro VS Code extension formats them.
- **UI components** are added from `packages/ui` with `pnpm exec shadcn add <name>`, then `pnpm fix` to match the lint rules. Apps import them as `@freemadeira/ui/components/<name>`. Each app's `src/styles/global.css` imports Tailwind, then `@freemadeira/ui/styles.css`, then overrides the tokens with its brand.
- **Site variants.** Until the sites share one design system, shared components carry a variant per site, prefixed with it: `fm`, `fm-outline`, `fm-outline-light`, `atlantis`, `atlantis-outline` on the button. To style a link as a button, put `buttonVariants({ variant })` on the `<a>`.
- **Astro islands.** Ship no JavaScript by default. React components render to HTML; add `client:*` only where a component needs to be interactive, and prefer `client:visible` or `client:idle`. An island gets Astro-rendered markup (an SVG, a list of links) through a slot.
- **Images** live in `src/assets/` and go through `astro:assets`, optimised at build time. Give `<Image>` both `width` and `widths`, or the fallback `src` is the full-size original. An island gets its image from `getImage()` as `src` and `srcset` props. Illustrations and logos are `.svg` files imported as components. `public/` is only for files that need a fixed URL.
- **Copy.** UI strings and page copy are Paraglide messages, keyed by page and section (`about_donations_title`). Lists and structured content (events, people, FAQs) are typed modules in `src/data/`, with translated fields as `Record<Locale, string>`. Names, bios and similar stay in the language they were written in.

### i18n

- Portuguese lives at the root and English under `/en`, with translated slugs: `/sobre` and `/en/about` are the same page.
- Each app lists every page's paths in `src/i18n/routes.ts`. Pages, links, the language switcher and hreflang all read that map, so a new page gets its entry there first.
- A page is two thin files, such as `src/pages/sobre.astro` and `src/pages/en/about.astro`, rendering one view from `src/views/`.
- UI strings are Paraglide messages in `messages/{pt,en}.json`. Pages are prerendered, so pass the locale explicitly: `m.home_title({}, { locale })`, with `locale = toLocale(Astro.currentLocale)`.
- The sites were English-only, with no `/en`. `legacyRedirects(routes)` in each `astro.config.ts` sends the old paths to their English pages with a 301, unless a Portuguese page now has that path. Add other old URLs to `redirects` by hand.
- Planned: edge middleware that sends a first-time visitor whose browser prefers English to the English page. The language switcher sets a cookie that turns it off.

### freemadeira.org specifics

- `/.well-known/nostr.json` (NIP-05) and `/.well-known/lnurlp/<name>` (Lightning addresses paid through Blink) are on-demand endpoints, not files in `public/`. The Vercel adapter ignores `vercel.json` headers, and wallets and Nostr clients need CORS. The CDN caches both for a day.
- The newsletter runs on MailerLite. The sign-up form posts to `/api/newsletter/subscribe`. Each newsletter email links to `/newsletter/preferencias/<email>/<token>`, rendered on demand, which checks the token and keeps the subscriber in a sealed cookie for `/api/newsletter/preferences`. Both need `MAILERLITE_TOKEN` and `SESSION_PASSWORD` (see `apps/freemadeira/.env.example`), in Vercel and in a local `.env`.
- Upcoming and recurring events are listed by hand in `src/data/events.ts` until they come from freehub. Past events drop off at the next build.
- The blog (`/blog`, `/en/blog`, each post at `/blog/<slug>`, and an RSS feed per language) renders on demand from the database, through `packages/blog`, and Vercel caches it (ISR) until the indexer revalidates the pages a post changed. `astro.config.ts` caches only those routes: the newsletter preferences page shows one subscriber's data and must never be cached. The page looks a post up before rendering, so an old slug answers 301 and a missing post 404. Each language's blog lists only its own posts. Without `LIBSQL_URL` the blog is empty, not broken.

### bitcoinatlantis.com specifics

- The site is the 2024 edition's archive until the 2028 lineup and programme come from freehub. Its content is static: speakers, satellite events, FAQs and the rest live in `src/data/`, and the photo gallery and videos stay on S3.
- `/.well-known/nostr.json` is an on-demand endpoint, like freemadeira.org's.

### apoio.freemadeira.org specifics

- The merchant guide: how a business in Madeira starts taking Bitcoin. Every page is static. The chapters, FAQ and glossary are typed modules in `src/data/`, in Portuguese only, at the root (`/porque-aceitar`); their language link goes to the English home. Only the home and the flyer have English pages.
- The header and footer are its own, not freemadeira.org's: the logo goes back to freemadeira.org and the guide's name to the guide's home.
- The flyer (`/folheto`, `/en/flyer`) is the printed tri-fold's copy, in PT, EN, DE and FR, and prints as two A4 landscape sheets. Its stylesheet (`flyer.css`, under `.apoio-flyer`) and its full-resolution images in `src/assets/flyer/` follow the paper, not the site. The QR code on its back opens the site's root, so `/` must stay the Portuguese home.

### The app (`apps/app`)

- Expo (SDK 58) with Expo Router: one codebase for iOS, Android and the web. Routes are files in `src/app/`. The bundle identifier is `org.freemadeira.app` on both stores, and the deep-link scheme is `freemadeira`.
- Styling is React Native's `StyleSheet`; `packages/ui` renders DOM and doesn't apply. The brand lives in `src/theme/`: the palette from freemadeira.org's `global.css` (in hex, as React Native has no `oklch()`). For now the app is dark only, the "Expedição" look: a warm night (`ink` in `src/theme/tokens.ts`), glass cards over blurred photos of the island, white type and the sun yellow for the one main action. Build screens from `src/components/` (`TabScreen`, `StackScreen`, `Sheet`, `Card`, `Button`, `Text` and the rest) and the tokens, not one-off styles.
- The typeface is Schibsted Grotesk, weights 400 to 700, loaded as one family by `useFonts` while the splash screen stays up. Pick a weight with `fontWeight`, as in CSS, or use `src/components/text.tsx`.
- Copy is Paraglide messages in `messages/{pt,en}.json`, as on the sites, but there's no locale in the URL: `useLocale()` picks the first of the device's languages the app speaks, and every message gets it, `m.app_name({}, { locale })`. On iOS and Android 13+ the system settings can set the app's language.
- The web build is static, one HTML file per route, and installs as a PWA (`public/manifest.webmanifest`, `public/sw.js`; bump `CACHE` in the service worker when its caching changes). `src/app/+html.tsx` must render the nodes from `useServerDocumentContext()`, or the pages ship no JavaScript. A route's `<head>` comes from its `generateMetadata` export, run at build time in Portuguese. The static HTML can't know the visitor's colour scheme or language, so until the page hydrates it renders light and in Portuguese (`useHydrated()`).
- Native work runs in development builds (`expo-dev-client`), not Expo Go: `pnpm --filter app ios` or `android` builds one locally (Xcode or Android Studio). `ios/` and `android/` are generated by prebuild and never committed; native settings go in `app.json`.
- The launch splash is animated: the native splash is a plain warm night (`#1a1613`, a blank image) held until `src/components/splash/animated-splash.tsx` draws its first frame on the same colour. In Skia, golden dust gathers into Madeira (the main island only), then rises into the logo; it waits for the fonts, fades and reveals the app. Reduce Motion and the web (`animated-splash.web.tsx`, no Skia download) get a calm fade. Timings and grain paths are pure modules in `src/features/splash/`, tested with `node --test`; the artwork's paths are in `src/features/brand/paths.ts`.
- Screens read data only through the hooks in `src/data/queries.ts`, which call a `DataSource` (`src/data/source.ts`). For now that's the mock in `src/data/mock/`: fixtures relative to today, writes kept in memory, invoices "paid" after a few seconds. The API implements the same interface later. In development, the dev menu (`/dev`, from Personal) switches between normal, empty and worst-case data, sets the latency, signs in and out, and opens every screen.
- Sheets (place, event, donate, sign-in…) are routes presented as transparent modals; `Sheet` animates itself and slides away before the route goes. Pressables give haptics (`PressableScale`, `src/lib/haptics.ts`); lists rise in with `enterAt(index)`.
- The map is a placeholder until its engine is chosen: Madeira as a field of dots (`DotIsland`) with the spots lit.
- Hermes, the app's JavaScript engine, has no `Array#toSorted`, and calling it fails only on the device, not in tests. Use `sorted()` from `src/lib/sorted.ts`.
- The icons in `assets/images/` and `public/icons/` are placeholders, cut from the logo's sun and mountain.

## Deploying

- Each app is its own Vercel project in the FREE Madeira team: the projects are named after their domains, `freemadeira.org`, `bitcoinatlantis.com` and `apoio.freemadeira.org`. Each has its root directory set to `apps/<name>`, the Astro framework preset, Node.js 24.x (`devEngines` refuses anything else) and `main` as its production branch.
- The app's web build is a Vercel project too, `app.freemadeira.org`, with its root directory set to `apps/app` and the framework preset "Other": `vercel.json` sets the build command, the `dist` output and the cache headers. It serves static files only and needs no environment variables. The iOS and Android builds aren't automated yet.
- Turn on "Skip deployments when there are no changes" in each project, and set Function Region to Frankfurt (`fra1`), next to the VPS.
- Environment variables: freemadeira.org needs `MAILERLITE_TOKEN` and `SESSION_PASSWORD` for the newsletter, and `LIBSQL_URL`, a read-only `LIBSQL_AUTH_TOKEN` and `ISR_BYPASS_TOKEN` (at least 32 characters, the indexer's `REVALIDATE_TOKEN`) for the blog; bitcoinatlantis.com and apoio.freemadeira.org need none.
- sqld and the indexer run on the VPS through Coolify. See `infra/README.md` for both, and `services/indexer/README.md` for the indexer and the post events it reads.
