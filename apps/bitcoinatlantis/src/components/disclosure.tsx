import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@freemadeira/ui/components/collapsible";
import { cn } from "cn";
import { MinusIcon } from "lucide-react";
import type { ReactNode } from "react";

interface DisclosureProps {
  children: ReactNode;
  className?: string;
  /** Classes for the box around the plus and minus. */
  iconClassName?: string;
  /** Keep the closed panel in the page, so search engines and find-in-page see it. */
  keepMounted?: boolean;
  panelClassName?: string;
  summary: ReactNode;
  triggerClassName?: string;
}

/** A row that opens with a plus and closes with a minus, as on the 2024 site. */
export function Disclosure({
  children,
  className,
  iconClassName,
  keepMounted = false,
  panelClassName,
  summary,
  triggerClassName,
}: DisclosureProps) {
  return (
    <Collapsible className={cn("pt-6", className)}>
      {/* The 2024 icons sat in a 24px box, level with the first line. */}
      <CollapsibleTrigger
        className={cn(
          "group text-fg flex w-full items-start justify-between text-left",
          triggerClassName
        )}
      >
        {summary}
        <span
          className={cn(
            "text-subtle group-hover:text-fg ml-6 flex h-7 w-6 shrink-0 items-center justify-center transition-colors",
            iconClassName
          )}
        >
          {/* Two bars: the upright one lies down as the panel opens. */}
          <span className="relative size-5" aria-hidden="true">
            <MinusIcon className="absolute inset-0 size-5" />
            <MinusIcon className="ease-brand absolute inset-0 size-5 rotate-90 transition-transform duration-[280ms] group-data-panel-open:rotate-0 motion-reduce:transition-none" />
          </span>
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent
        hiddenUntilFound={keepMounted}
        keepMounted={keepMounted}
      >
        {/* The gap is padding inside the panel, so it grows with it. */}
        <div className={cn("pt-2", panelClassName)}>{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
