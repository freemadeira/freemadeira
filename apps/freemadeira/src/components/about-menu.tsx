import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@freemadeira/ui/components/dropdown-menu";
import { cn } from "cn";
import { ChevronDown } from "lucide-react";

import { menuItemClass } from "@/lib/navigation";

interface Props {
  current: string;
  items: { href: string; label: string }[];
  label: string;
}

/** The desktop header's dropdown for the pages about FREE Madeira. */
export default function AboutMenu({ current, items, label }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(menuItemClass, "data-popup-open:bg-surface-2 gap-1.5")}
      >
        {label}
        <ChevronDown aria-hidden="true" size={15} strokeWidth={2} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="bg-page ring-line w-64 rounded-[22px] p-2 shadow-none ring-1"
        sideOffset={10}
      >
        {items.map((item) => (
          <DropdownMenuLinkItem
            aria-current={item.href === current ? "page" : undefined}
            className={cn(
              "text-subtle focus:bg-surface-2 focus:text-fg rounded-input cursor-pointer px-3.5 py-3 text-[0.9375rem] transition-colors",
              item.href === current && "text-fg font-medium"
            )}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </DropdownMenuLinkItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
