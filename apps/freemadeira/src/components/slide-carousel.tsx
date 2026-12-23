import { buttonVariants } from "@freemadeira/ui/components/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@freemadeira/ui/components/carousel";
import type { CarouselApi } from "@freemadeira/ui/components/carousel";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { externalLinkProps } from "@/lib/links";
import { containerWrapper } from "@/lib/typography";

export interface Slide {
  buttons: { href: string; label: string; light?: boolean }[];
  /** An optimised image from getImage(). */
  image: { sizes: string; src: string; srcset: string };
  /** Madeira's slides: their heading, under a short title that isn't shown. */
  subtitle?: string;
  text: string;
  title: string;
}

interface Props {
  label: string;
  nextLabel: string;
  previousLabel: string;
  slides: Slide[];
}

const AUTOPLAY_MS = 10_000;

const arrowButton =
  "inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-white/16 text-white backdrop-blur-md backdrop-saturate-150 transition-colors hover:bg-white/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/16";

function Controls({
  nextLabel,
  previousLabel,
}: Omit<Props, "label" | "slides">) {
  const { canScrollNext, canScrollPrev, scrollNext, scrollPrev } =
    useCarousel();
  return (
    <div className="absolute right-5 bottom-5 sm:right-8 sm:bottom-8 lg:right-12 lg:bottom-12">
      <div className="flex gap-2">
        <button
          className={arrowButton}
          disabled={!canScrollPrev}
          onClick={scrollPrev}
          type="button"
        >
          <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
          <span className="sr-only">{previousLabel}</span>
        </button>
        <button
          className={arrowButton}
          disabled={!canScrollNext}
          onClick={scrollNext}
          type="button"
        >
          <ArrowRight
            aria-hidden="true"
            className="size-5"
            strokeWidth={1.75}
          />
          <span className="sr-only">{nextLabel}</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Framed photo slides, inside the page's gutter. They advance every ten seconds and pause while
 * the pointer is over them, or for two rounds after someone uses the arrows.
 */
export default function SlideCarousel({
  label,
  nextLabel,
  previousLabel,
  slides,
}: Props) {
  const [api, setApi] = useState<CarouselApi>();
  const [pausedUntil, setPausedUntil] = useState(0);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (!api) {
      return;
    }
    const pause = () => setPausedUntil(Date.now() + AUTOPLAY_MS * 2);
    api.on("pointerDown", pause);
    const timer = setInterval(() => {
      if (hovering || Date.now() < pausedUntil) {
        return;
      }
      if (api.canScrollNext()) {
        api.scrollNext();
      } else {
        api.scrollTo(0);
      }
    }, AUTOPLAY_MS);
    return () => {
      clearInterval(timer);
      api.off("pointerDown", pause);
    };
  }, [api, hovering, pausedUntil]);

  return (
    <div className={containerWrapper}>
      <Carousel
        aria-label={label}
        className="rounded-frame relative overflow-hidden"
        onClickCapture={() => setPausedUntil(Date.now() + AUTOPLAY_MS * 2)}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        setApi={setApi}
      >
        <CarouselContent className="ml-0">
          {slides.map((slide) => (
            <CarouselItem className="flex pl-0" key={slide.title}>
              {/* Tall, and taller when the text needs it, so it never runs
                  under the arrows. Every slide stretches to the tallest. */}
              <div className="relative isolate flex min-h-[min(86svh,46rem)] w-full flex-col justify-end px-6 pt-24 pb-24 text-white select-none sm:px-10 sm:pb-28 lg:px-14 lg:pb-14">
                <img
                  alt=""
                  className="absolute inset-0 -z-10 size-full object-cover"
                  decoding="async"
                  draggable={false}
                  // Once the carousel runs, the next slides load ahead of their turn.
                  loading={api ? "eager" : "lazy"}
                  sizes={slide.image.sizes}
                  src={slide.image.src}
                  srcSet={slide.image.srcset}
                />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/45 to-black/5 lg:bg-linear-to-tr lg:from-black/75 lg:via-black/35 lg:to-transparent" />
                <div className="flex w-full flex-col items-start gap-5 md:w-4/5 lg:w-3/5 xl:w-1/2">
                  <h2 className={slide.subtitle ? "text-h2" : "text-h1"}>
                    {slide.subtitle ?? slide.title}
                  </h2>
                  <p className="text-lead text-pretty text-white/85">
                    {slide.text}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {slide.buttons.map((button) => (
                      <a
                        className={buttonVariants({
                          variant: button.light ? "fm-outline-light" : "fm",
                        })}
                        href={button.href}
                        key={button.href}
                        {...externalLinkProps(button.href)}
                      >
                        {button.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <Controls nextLabel={nextLabel} previousLabel={previousLabel} />
      </Carousel>
    </div>
  );
}
