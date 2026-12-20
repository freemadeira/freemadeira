import type { Locale } from "@freemadeira/i18n";
import { buttonVariants } from "@freemadeira/ui/components/button";
import { cn } from "cn";
import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode, SubmitEvent } from "react";

interface Props {
  /** Shown once joined: the social links, rendered by Astro. */
  children?: ReactNode;
  labels: {
    email: string;
    emailPlaceholder: string;
    error: string;
    errorInvalid: string;
    name: string;
    namePlaceholder: string;
    optional: string;
    privacy: string;
    sending: string;
    submit: string;
    successText: string;
    successTitle: string;
  };
  locale: Locale;
}

type Status = "failed" | "idle" | "invalid" | "joined" | "sending";

// Long enough that the spinner reads as a step, not a flicker.
const MIN_SENDING_MS = 600;

const fieldClass =
  "h-12 w-full rounded-xl border border-gray-300 bg-white/80 px-4 text-base text-basalt shadow-xs transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-gray-400 hover:border-gray-400 focus:border-yellow-500 focus:ring-4 focus:ring-yellow/30 aria-invalid:border-red-500 aria-invalid:ring-red-500/15";

// The confetti for joining: the site's yellows, with the darker golds that
// still show on white.
const YELLOWS = ["#ffc700", "#ffd84d", "#ffe380", "#e6b300", "#b38b00"];

/**
 * A burst of confetti from the check's circle. canvas-confetti loads only
 * now, so the page doesn't carry it, and stays still with Reduce Motion.
 */
async function celebrate(from: Element) {
  const { default: confetti } = await import("canvas-confetti");
  const box = from.getBoundingClientRect();
  const origin = {
    x: (box.left + box.width / 2) / window.innerWidth,
    y: (box.top + box.height / 2) / window.innerHeight,
  };
  const burst = {
    colors: YELLOWS,
    disableForReducedMotion: true,
    origin,
    scalar: 0.9,
    ticks: 260,
    zIndex: 60,
  };
  // A wide, slow spray under a narrow, fast one.
  confetti({ ...burst, particleCount: 70, spread: 120, startVelocity: 24 });
  confetti({ ...burst, particleCount: 90, spread: 55, startVelocity: 42 });
}

// The two layers of the button and of the form/thank-you swap share a cell,
// so neither swap moves the page.
const layer = "col-start-1 row-start-1";

export default function WaitlistForm({ children, labels, locale }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const thanks = useRef<HTMLElement>(null);
  const check = useRef<HTMLSpanElement>(null);
  const id = useId();
  const joined = status === "joined";
  const sending = status === "sending";
  // The spinner stays while the form fades out after joining.
  const busy = sending || joined;

  useEffect(() => {
    if (!joined) {
      return;
    }
    // Screen readers read the thank-you; the page stays where it is.
    thanks.current?.focus({ preventScroll: true });
    // The confetti waits for the check's circle to land.
    const timer = window.setTimeout(() => {
      if (check.current) {
        celebrate(check.current).catch(() => {
          // No confetti if it can't load: the thank-you is the news.
        });
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [joined]);

  async function join(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) {
      return;
    }
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const startedAt = performance.now();
    setStatus("sending");
    let next: Status = "failed";
    try {
      const response = await fetch("/api/waitlist", {
        body: JSON.stringify(fields),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      if (response.ok) {
        next = "joined";
      } else if (response.status === 400) {
        next = "invalid";
      }
    } catch {
      // Offline, or the request was blocked: shown as failed.
    }
    const elapsed = performance.now() - startedAt;
    window.setTimeout(
      () => setStatus(next),
      Math.max(0, MIN_SENDING_MS - elapsed)
    );
  }

  // Editing after an error clears it.
  const clearError = () => {
    if (status === "failed" || status === "invalid") {
      setStatus("idle");
    }
  };

  let message: ReactNode = labels.privacy;
  if (status === "invalid" || status === "failed") {
    message = (
      <span className="text-red-600">
        {status === "invalid" ? labels.errorInvalid : labels.error}
      </span>
    );
  }

  return (
    <div className="grid">
      {/* First in the document, so the form below can hide itself when this
          is the #joined target, which is how it shows without JavaScript. */}
      <section
        aria-labelledby={`${id}-thanks`}
        className={cn(
          layer,
          "peer/joined group/joined flex flex-col items-center self-center text-center outline-none",
          "ease-out-expo invisible translate-y-3 opacity-0 blur-sm transition-[opacity,translate,filter,visibility] duration-700",
          "target:visible target:translate-y-0 target:opacity-100 target:blur-none",
          "data-shown:visible data-shown:translate-y-0 data-shown:opacity-100 data-shown:blur-none data-shown:delay-200"
        )}
        data-shown={joined || undefined}
        id="joined"
        ref={thanks}
        tabIndex={-1}
      >
        <span
          ref={check}
          className="bg-yellow ease-out-expo grid size-14 scale-50 place-items-center rounded-full text-yellow-900 transition-[scale] duration-700 group-target/joined:scale-100 group-data-shown/joined:scale-100 group-data-shown/joined:delay-200"
        >
          <svg
            aria-hidden="true"
            className="size-7"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
          >
            {/* Drawn in, once the circle has landed. */}
            <path
              className="ease-out-expo transition-[stroke-dashoffset] duration-500 [stroke-dasharray:1] [stroke-dashoffset:1] group-target/joined:[stroke-dashoffset:0] group-data-shown/joined:delay-500 group-data-shown/joined:[stroke-dashoffset:0]"
              d="M5 12.5l4.5 4.5L19 7.5"
              pathLength={1}
            />
          </svg>
        </span>
        <h2
          className="font-display text-basalt mt-5 text-3xl font-bold tracking-tight"
          id={`${id}-thanks`}
        >
          {labels.successTitle}
        </h2>
        <p className="mt-2 max-w-sm text-lg text-gray-600">
          {labels.successText}
        </p>
        <div className="mt-4">{children}</div>
      </section>

      <form
        action="/api/waitlist"
        aria-hidden={joined || undefined}
        className={cn(
          layer,
          "ease-out-expo transition-[opacity,translate,filter,visibility] duration-300 peer-target/joined:invisible",
          joined && "invisible -translate-y-2 opacity-0 blur-sm"
        )}
        method="post"
        onSubmit={join}
      >
        <input name="locale" type="hidden" value={locale} />
        {/* A field only bots fill in. */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] size-px overflow-hidden"
        >
          <label>
            Website
            <input
              autoComplete="off"
              name="website"
              tabIndex={-1}
              type="text"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div>
            <label
              className="text-basalt mb-1.5 block text-sm font-medium"
              htmlFor={`${id}-email`}
            >
              {labels.email}
            </label>
            <input
              aria-describedby={`${id}-message`}
              aria-invalid={status === "invalid" || undefined}
              autoComplete="email"
              className={fieldClass}
              id={`${id}-email`}
              inputMode="email"
              maxLength={254}
              name="email"
              onChange={clearError}
              placeholder={labels.emailPlaceholder}
              required
              type="email"
            />
          </div>

          <div>
            <label
              className="text-basalt mb-1.5 flex items-baseline justify-between text-sm font-medium"
              htmlFor={`${id}-name`}
            >
              {labels.name}
              <span className="font-normal text-gray-400">
                {labels.optional}
              </span>
            </label>
            <input
              autoComplete="name"
              className={fieldClass}
              id={`${id}-name`}
              maxLength={100}
              name="name"
              onChange={clearError}
              placeholder={labels.namePlaceholder}
              type="text"
            />
          </div>

          <button
            aria-disabled={sending || undefined}
            aria-label={sending ? labels.sending : labels.submit}
            className={buttonVariants({
              className: "h-12 w-full rounded-xl py-0 active:scale-[0.98]",
              variant: "atlantis",
            })}
            type="submit"
          >
            <span className="grid place-items-center">
              <span
                className={cn(
                  layer,
                  "ease-out-expo flex items-center gap-2 transition-[opacity,translate,filter] duration-300",
                  busy && "-translate-y-2 opacity-0 blur-[2px]"
                )}
              >
                {labels.submit}
                <ArrowRightIcon
                  aria-hidden="true"
                  className="transition-transform duration-200 ease-out group-hover/button:translate-x-0.5"
                />
              </span>
              <span
                className={cn(
                  layer,
                  "ease-out-expo transition-[opacity,translate,filter] duration-300",
                  !busy && "translate-y-2 opacity-0 blur-[2px]"
                )}
              >
                <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
              </span>
            </span>
          </button>
        </div>

        <p
          aria-live="polite"
          className="mt-4 min-h-10 text-center text-sm text-gray-500"
          id={`${id}-message`}
        >
          <span
            className="block animate-[fade-in_280ms_ease-out]"
            key={status === "sending" ? "idle" : status}
          >
            {message}
          </span>
          <span className="hidden text-red-600 target:block" id="failed">
            {labels.error}
          </span>
        </p>
      </form>
    </div>
  );
}
