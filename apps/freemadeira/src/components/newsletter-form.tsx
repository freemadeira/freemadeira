import type { Locale } from "@freemadeira/i18n";
import { buttonVariants } from "@freemadeira/ui/components/button";
import { cn } from "cn";
import { useId, useState } from "react";
import type { SubmitEvent, SyntheticEvent } from "react";

interface Props {
  /** Centres the message under the form, for a centred band. */
  centred?: boolean;
  labels: {
    email: string;
    error: string;
    errorInvalid: string;
    submit: string;
    success: string;
  };
  locale: Locale;
}

type Status = "idle" | "invalid" | "sending" | "success" | "error";

/**
 * The newsletter sign-up: the field and its button in one pill. Focused, the
 * pill takes the text colour's outline and a soft glow of sun.
 */
export default function NewsletterForm({ centred, labels, locale }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const id = useId();

  // Shown under the form, in place of the browser's own bubble.
  function reject(event: SyntheticEvent<HTMLInputElement>) {
    event.preventDefault();
    event.currentTarget.focus();
    setStatus("invalid");
  }

  async function subscribe(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    setStatus("sending");
    let ok = false;
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        body: JSON.stringify({ email, language: navigator.language, locale }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      ({ ok } = response);
    } catch {
      // Offline, or the request was blocked: shown as an error below.
    }
    if (ok) {
      form.reset();
    }
    setStatus(ok ? "success" : "error");
  }

  return (
    <form className="relative w-full" onSubmit={subscribe}>
      <div className="bg-surface ring-line focus-within:ring-fg flex items-center gap-2 rounded-full p-1.5 ring-1 transition-[box-shadow] duration-[180ms] focus-within:shadow-[0_0_0_6px_var(--sun-soft)]">
        <input
          aria-describedby={`${id}-message`}
          aria-invalid={status === "invalid" || undefined}
          aria-label={labels.email}
          autoComplete="email"
          className="text-fg placeholder:text-subtle h-11 min-w-0 grow rounded-full bg-transparent ps-4 text-base outline-none focus-visible:outline-none sm:ps-5"
          name="email"
          onChange={() => status === "invalid" && setStatus("idle")}
          onInvalid={reject}
          placeholder={labels.email}
          required
          type="email"
        />
        <button
          className={buttonVariants({ variant: "fm" })}
          disabled={status === "sending"}
          type="submit"
        >
          {labels.submit}
        </button>
      </div>
      {/* Below the form, out of the flow, so the layout doesn't move. */}
      <p
        aria-live="polite"
        className={cn(
          "text-subtle absolute inset-x-0 top-full mt-3 text-sm",
          centred ? "text-center" : "ps-6"
        )}
        id={`${id}-message`}
      >
        {status === "success" && labels.success}
        {status === "error" && labels.error}
        {status === "invalid" && labels.errorInvalid}
      </p>
    </form>
  );
}
