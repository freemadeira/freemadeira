import { cn } from "cn";
import { ChevronUpIcon } from "lucide-react";
import { useEffect, useState } from "react";

/** Keeps the button clear of the footer, which it would otherwise cover. */
const FOOTER_HEIGHT = 360;

interface ScrollUpProps {
  label: string;
}

/** Back to the top, once the reader is a screen down and above the footer. */
export function ScrollUp({ label }: ScrollUpProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const pastFirstScreen = window.scrollY > window.innerHeight;
      const aboveFooter =
        window.innerHeight + window.scrollY <
        document.body.offsetHeight - FOOTER_HEIGHT;
      setVisible(pastFirstScreen && aboveFooter);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "ease-brand fixed right-2 bottom-6 transition-[opacity,translate] duration-[280ms] sm:right-6 lg:right-8 lg:bottom-8",
        !visible && "translate-y-2 opacity-0"
      )}
      inert={!visible}
    >
      <a
        href="#top"
        aria-label={label}
        className="bg-surface-2/90 text-fg ease-brand hover:bg-sun hover:text-ink inline-flex size-11 items-center justify-center rounded-full backdrop-blur-md transition-colors duration-[180ms] active:scale-[0.98]"
      >
        <ChevronUpIcon className="size-5" strokeWidth={1.75} />
      </a>
    </div>
  );
}
