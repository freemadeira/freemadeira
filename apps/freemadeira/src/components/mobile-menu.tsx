import { buttonVariants } from "@freemadeira/ui/components/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@freemadeira/ui/components/sheet";
import { cn } from "cn";
import {
  ChevronLeft,
  ChevronRight,
  MenuIcon,
  Moon,
  Sun,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

interface Link {
  href: string;
  label: string;
}

interface Props {
  about: { items: Link[]; label: string };
  apoio: Link;
  backLabel: string;
  bitcoinAtlantis: Link;
  blog: Link;
  closeLabel: string;
  current: string;
  home: string;
  language: Link & { hreflang: string; lang: string };
  learn: Link;
  /** The logo, rendered by Astro and passed in as a slot. */
  logo?: ReactNode;
  openLabel: string;
  shop: Link;
  themeLabel: string;
}

const roundButton =
  "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-surface-2 active:scale-[0.98]";
const bigLink =
  "flex w-full cursor-pointer items-center justify-between py-3 text-left text-[1.75rem] leading-tight font-[550] tracking-[-0.022em] text-subtle transition-colors hover:text-fg aria-[current=page]:text-fg";

/**
 * The header menu below the lg breakpoint: a page of large links, with the
 * About pages on a page of their own.
 */
export default function MobileMenu(props: Props) {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <Sheet onOpenChange={(open) => !open && setAboutOpen(false)}>
      <SheetTrigger className={cn(roundButton, "-me-2.5 lg:hidden")}>
        <span className="sr-only">{props.openLabel}</span>
        <MenuIcon aria-hidden="true" size={26} strokeWidth={1.75} />
      </SheetTrigger>
      <SheetContent
        className="bg-page text-fg gap-0 overflow-y-auto border-0 p-0 shadow-none data-[side=right]:w-full data-[side=right]:sm:max-w-md lg:hidden"
        showCloseButton={false}
        side="right"
      >
        <SheetTitle className="sr-only">{props.about.label}</SheetTitle>
        <div className="flex h-20 shrink-0 items-center justify-between px-5 sm:h-24 sm:px-8">
          <a className="rounded-input -m-1 p-1" href={props.home}>
            {props.logo}
          </a>
          <SheetClose className={cn(roundButton, "-me-2.5")}>
            <span className="sr-only">{props.closeLabel}</span>
            <XIcon aria-hidden="true" size={26} strokeWidth={1.75} />
          </SheetClose>
        </div>

        {aboutOpen ? (
          <div className="flex flex-col px-5 pt-4 pb-8 sm:px-8">
            <button
              className="text-subtle hover:text-fg -ms-1 flex w-fit cursor-pointer items-center gap-1 py-2 text-base transition-colors"
              onClick={() => setAboutOpen(false)}
              type="button"
            >
              <ChevronLeft aria-hidden="true" size={20} strokeWidth={1.75} />
              {props.backLabel}
            </button>
            <p className="text-h2 mt-4 mb-4">{props.about.label}</p>
            <ul className="flex flex-col">
              {props.about.items.map((item) => (
                <li key={item.href}>
                  <a
                    aria-current={
                      item.href === props.current ? "page" : undefined
                    }
                    className={bigLink}
                    href={item.href}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex grow flex-col justify-between gap-10 px-5 pt-4 pb-8 sm:px-8">
            <ul className="flex flex-col">
              <li>
                <button
                  className={bigLink}
                  onClick={() => setAboutOpen(true)}
                  type="button"
                >
                  {props.about.label}
                  <ChevronRight
                    aria-hidden="true"
                    size={24}
                    strokeWidth={1.75}
                  />
                </button>
              </li>
              <li>
                <a
                  aria-current={
                    props.current.startsWith(props.blog.href)
                      ? "page"
                      : undefined
                  }
                  className={bigLink}
                  href={props.blog.href}
                >
                  {props.blog.label}
                </a>
              </li>
              <li>
                <a className={bigLink} href={props.apoio.href}>
                  {props.apoio.label}
                </a>
              </li>
              <li>
                <a
                  className={bigLink}
                  href={props.bitcoinAtlantis.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {props.bitcoinAtlantis.label}
                </a>
              </li>
            </ul>
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4">
                <a
                  className="text-subtle hover:text-fg text-base transition-colors"
                  href={props.language.href}
                  hrefLang={props.language.hreflang}
                  lang={props.language.lang}
                >
                  {props.language.label}
                </a>
                {/* The brand's theme script handles the click. */}
                <button
                  aria-label={props.themeLabel}
                  className={cn(roundButton, "-me-2.5")}
                  data-theme-toggle
                  type="button"
                >
                  <Sun
                    aria-hidden="true"
                    className="theme-light"
                    size={20}
                    strokeWidth={1.75}
                  />
                  <Moon
                    aria-hidden="true"
                    className="theme-dark"
                    size={20}
                    strokeWidth={1.75}
                  />
                </button>
              </div>
              <div className="flex flex-col gap-2">
                <a
                  className={cn(
                    buttonVariants({ size: "lg", variant: "fm" }),
                    "w-full"
                  )}
                  href={props.shop.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {props.shop.label}
                </a>
                <a
                  className={cn(
                    buttonVariants({ size: "lg", variant: "fm-outline" }),
                    "w-full"
                  )}
                  href={props.learn.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {props.learn.label}
                </a>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
