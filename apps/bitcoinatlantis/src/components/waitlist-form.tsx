import type { Locale } from "@freemadeira/i18n";
import { buttonVariants } from "@freemadeira/ui/components/button";
import { cn } from "cn";
import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode, SubmitEvent, SyntheticEvent } from "react";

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

// Inputs at the brand's 14 px, ringed in the line colour; focus rings them in
// the text colour with a soft sun halo (as freemadeira.org's newsletter).
const fieldClass =
  "rounded-input bg-surface text-fg ring-line placeholder:text-subtle ease-brand hover:ring-subtle/50 focus:ring-fg aria-invalid:ring-destructive h-12 w-full px-4 text-base ring-1 transition-[box-shadow] duration-[180ms] outline-none focus:shadow-[0_0_0_6px_var(--sun-soft)] focus-visible:outline-none";

// The confetti for joining: the brand's sun, its paler shades, and darker
// golds that still show on white.
const YELLOWS = ["#ffcb05", "#ffd84d", "#ffe380", "#e6b300", "#b38b00"];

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

  // Shown under the form, in place of the browser's own bubble.
  const reject = (event: SyntheticEvent<HTMLInputElement>) => {
    event.preventDefault();
    event.currentTarget.focus();
    setStatus("invalid");
  };

  let message: ReactNode = labels.privacy;
  if (status === "invalid" || status === "failed") {
    message = (
      <span className="text-destructive">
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
          "ease-brand invisible translate-y-3 opacity-0 blur-sm transition-[opacity,translate,filter,visibility] duration-700",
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
          className="bg-sun ease-brand text-ink grid size-14 scale-50 place-items-center rounded-full transition-[scale] duration-700 group-target/joined:scale-100 group-data-shown/joined:scale-100 group-data-shown/joined:delay-200"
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
              className="ease-brand transition-[stroke-dashoffset] duration-500 [stroke-dasharray:1] [stroke-dashoffset:1] group-target/joined:[stroke-dashoffset:0] group-data-shown/joined:delay-500 group-data-shown/joined:[stroke-dashoffset:0]"
              d="M5 12.5l4.5 4.5L19 7.5"
              pathLength={1}
            />
          </svg>
        </span>
        <h2 className="text-h2 mt-5" id={`${id}-thanks`}>
          {labels.successTitle}
        </h2>
        <p className="text-lead text-subtle mt-2 max-w-sm">
          {labels.successText}
        </p>
        <div className="mt-5">{children}</div>
      </section>

      <form
        action="/api/waitlist"
        aria-hidden={joined || undefined}
        className={cn(
          layer,
          "ease-brand transition-[opacity,translate,filter,visibility] duration-[280ms] peer-target/joined:invisible",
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
              className="mb-2 block text-sm font-medium"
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
              onInvalid={reject}
              placeholder={labels.emailPlaceholder}
              required
              type="email"
            />
          </div>

          <div>
            <label
              className="mb-2 flex items-baseline justify-between text-sm font-medium"
              htmlFor={`${id}-name`}
            >
              {labels.name}
              <span className="text-subtle font-normal">{labels.optional}</span>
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
              className: "mt-2 w-full",
              size: "lg",
              variant: "atlantis",
            })}
            type="submit"
          >
            <span className="grid place-items-center">
              <span
                className={cn(
                  layer,
                  "ease-brand flex items-center gap-2 transition-[opacity,translate,filter] duration-[280ms]",
                  busy && "-translate-y-2 opacity-0 blur-[2px]"
                )}
              >
                {labels.submit}
                <ArrowRightIcon aria-hidden="true" className="size-4.5" />
              </span>
              <span
                className={cn(
                  layer,
                  "ease-brand transition-[opacity,translate,filter] duration-[280ms]",
                  !busy && "translate-y-2 opacity-0 blur-[2px]"
                )}
              >
                <LoaderCircleIcon
                  aria-hidden="true"
                  className="size-5 animate-spin"
                />
              </span>
            </span>
          </button>
        </div>

        <p
          aria-live="polite"
          className="text-subtle mt-4 min-h-10 text-center text-sm"
          id={`${id}-message`}
        >
          <span
            className="block animate-[fade-in_280ms_ease-out]"
            key={status === "sending" ? "idle" : status}
          >
            {message}
          </span>
          <span className="text-destructive hidden target:block" id="failed">
            {labels.error}
          </span>
        </p>
      </form>
    </div>
  );
}
