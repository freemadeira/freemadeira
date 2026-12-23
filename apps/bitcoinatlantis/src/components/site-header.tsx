import { buttonVariants } from "@freemadeira/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@freemadeira/ui/components/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@freemadeira/ui/components/popover";
import { cn } from "cn";
import {
  ChevronDownIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

export interface HeaderLink {
  href: string;
  label: string;
  /** Listed under "More" on wide screens. */
  more?: boolean;
}

interface SiteHeaderProps {
  /** Tighter nav between xl and 2xl, for labels too long to fit (Portuguese). */
  compactNav?: boolean;
  /** The button next to the menu: the waitlist, until tickets are on sale. */
  cta: { href: string; label: string };
  currentPath: string;
  /** The FREE Madeira logo, rendered by Astro (slot "endorsement"). */
  endorsement?: ReactNode;
  labels: { menu: string; more: string; organisedBy: string; theme: string };
  language: { href: string; hreflang: string; label: string; lang: string };
  links: HeaderLink[];
  /** The Bitcoin Atlantis logo, rendered by Astro (slot "logo"). */
  logo?: ReactNode;
  logoHref: string;
  /** Over the home page's film: white and clear until the page scrolls. */
  overMedia?: boolean;
}

/** A nav link: the text colour, a sun underline when it is the current page. */
function linkClass(active: boolean) {
  return cn(
    "decoration-sun ease-brand font-medium decoration-[1.5px] underline-offset-[6px] transition-colors duration-[180ms]",
    active
      ? "underline"
      : "opacity-80 hover:underline hover:decoration-current/30 hover:opacity-100"
  );
}

const iconButton =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-[180ms] ease-brand hover:bg-current/10 active:scale-[0.98]";

/**
 * Sticks with the 2028 banner (base-layout.astro); the page shows through a
 * blur once scrolled. The open phone menu scrolls when it is taller than the
 * screen.
 */
export function SiteHeader({
  compactNav = false,
  cta,
  currentPath,
  endorsement,
  labels,
  language,
  links,
  logo,
  logoHref,
  overMedia = false,
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navbarLinks = links.filter((link) => !link.more);
  const moreLinks = links.filter((link) => link.more);
  const clear = overMedia && !scrolled && !open;

  return (
    <header
      className={cn(
        "ease-brand flex min-h-0 flex-col transition-[background-color,color] duration-[280ms]",
        clear ? "on-media text-white" : "text-fg",
        open && "bg-page",
        scrolled && !open && "bg-page/85 backdrop-blur-xl"
      )}
    >
      <Collapsible
        className="flex min-h-0 flex-col"
        open={open}
        onOpenChange={setOpen}
        render={<nav aria-label="Main" />}
      >
        <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
          <div className="relative flex min-h-fit shrink-0 items-center justify-between gap-4 py-2.5 sm:py-3">
            <div className="flex min-w-0 items-center gap-5">
              <a
                href={logoHref}
                aria-label="Bitcoin Atlantis"
                className="block h-10 shrink-0 sm:h-12"
              >
                {logo}
              </a>
              {/* The endorsement: the FREE Madeira logo at most half the
                  conference logo's height. */}
              <a
                href="https://freemadeira.org"
                className="hidden shrink-0 flex-col gap-1 opacity-90 transition-opacity hover:opacity-100 md:flex xl:hidden 2xl:flex"
              >
                <span className="text-xs leading-none opacity-75">
                  {labels.organisedBy}
                </span>
                <span className="block h-6">{endorsement}</span>
              </a>
            </div>

            <div
              className={cn(
                "hidden items-center xl:flex",
                compactNav ? "gap-x-5 2xl:gap-x-7" : "gap-x-7"
              )}
            >
              {navbarLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={currentPath === link.href ? "page" : undefined}
                  className={cn(
                    "py-1 whitespace-nowrap",
                    linkClass(currentPath === link.href)
                  )}
                >
                  {link.label}
                </a>
              ))}

              <Popover>
                <PopoverTrigger
                  className={cn(
                    "inline-flex items-center gap-x-1 py-1 outline-hidden",
                    linkClass(false)
                  )}
                >
                  {labels.more}
                  <ChevronDownIcon
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </PopoverTrigger>
                <PopoverContent
                  sideOffset={14}
                  className="rounded-card text-fg ring-line w-max min-w-52 gap-0 p-3 text-base shadow-none"
                >
                  {moreLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={
                        currentPath === link.href ? "page" : undefined
                      }
                      className={cn(
                        "rounded-input hover:bg-surface-2 block px-3 py-2 transition-colors",
                        currentPath === link.href && "bg-surface-2"
                      )}
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href={language.href}
                    hrefLang={language.hreflang}
                    lang={language.lang}
                    className="rounded-input text-subtle hover:bg-surface-2 hover:text-fg mt-1 block px-3 py-2 transition-colors"
                  >
                    {language.label}
                  </a>
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Only where the bar has room: on phones it is in the menu, and
                  from xl, where the nav fills the bar, under "More". */}
              <a
                href={language.href}
                hrefLang={language.hreflang}
                lang={language.lang}
                className={cn(
                  "hidden px-2 py-1 text-sm sm:inline xl:hidden",
                  linkClass(false)
                )}
              >
                {language.label}
              </a>
              <button
                type="button"
                data-theme-toggle
                aria-label={labels.theme}
                className={iconButton}
              >
                <SunIcon
                  className="theme-light size-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <MoonIcon
                  className="theme-dark size-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
              <a
                href={cta.href}
                className={cn(
                  buttonVariants({ variant: "atlantis" }),
                  "hidden sm:inline-flex"
                )}
              >
                <span className="whitespace-nowrap">{cta.label}</span>
              </a>

              <CollapsibleTrigger className={cn("group xl:hidden", iconButton)}>
                <span className="sr-only">{labels.menu}</span>
                <MenuIcon
                  className="block size-6 group-data-panel-open:hidden"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <XIcon
                  className="hidden size-6 group-data-panel-open:block"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </CollapsibleTrigger>
            </div>
          </div>

          <CollapsibleContent className="min-h-0 overflow-y-auto overscroll-contain xl:hidden">
            <div className="flex flex-col items-end gap-1 pt-2 pb-6 text-lg">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={currentPath === link.href ? "page" : undefined}
                  className={cn(
                    "px-3 py-1.5",
                    linkClass(currentPath === link.href)
                  )}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={language.href}
                hrefLang={language.hreflang}
                lang={language.lang}
                className={cn("px-3 py-1.5 sm:hidden", linkClass(false))}
              >
                {language.label}
              </a>
              <a
                href={cta.href}
                className={cn(
                  buttonVariants({ variant: "atlantis" }),
                  "mt-3 mr-3 sm:hidden"
                )}
              >
                {cta.label}
              </a>
            </div>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </header>
  );
}
