import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";

// The sites' buttons, in the brand's direction D: pills, weight 500, colour-only
// hovers, a press that scales to 0.98. The names are the sites' old variants,
// kept so pages didn't need to change; both families now look the same.
const freemadeira = ["fm", "fm-outline", "fm-outline-light"] as const;
const bitcoinatlantis = ["atlantis", "atlantis-outline"] as const;
const brand = [...freemadeira, ...bitcoinatlantis];
const brandShape =
  "w-fit rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-[180ms] ease-brand active:not-aria-[haspopup]:translate-y-0 active:not-aria-[haspopup]:scale-[0.98]";

const buttonClasses = cva(
  "group/button focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    compoundVariants: [
      {
        class: `${brandShape} h-[46px] gap-2 px-[22px] text-base`,
        size: "default",
        variant: brand,
      },
      {
        class: `${brandShape} h-14 gap-2.5 px-7 text-[17px]`,
        size: "lg",
        variant: brand,
      },
      {
        class: `${brandShape} h-9 gap-1.5 px-4 text-sm`,
        size: "sm",
        variant: brand,
      },
    ],
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-lg": "size-9",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
      },
      variant: {
        atlantis: "bg-sun text-ink hover:bg-sun-hover border-0",
        "atlantis-outline":
          "text-fg border-0 bg-transparent shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--fg)_18%,transparent)] hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        fm: "bg-sun text-ink hover:bg-sun-hover border-0",
        "fm-outline":
          "text-fg border-0 bg-transparent shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--fg)_18%,transparent)] hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
        // Over photos and film: frosted white glass.
        "fm-outline-light":
          "border-0 bg-white/16 text-white backdrop-blur-md backdrop-saturate-150 hover:bg-white/26",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground aria-expanded:bg-secondary aria-expanded:text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
      },
    },
  }
);

/**
 * The classes, merged so a variant's shape wins over the base. Use it to style
 * a link as a button.
 */
function buttonVariants(props?: Parameters<typeof buttonClasses>[0]) {
  return cn(buttonClasses(props));
}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={buttonVariants({ className, size, variant })}
      {...props}
    />
  );
}

export { Button, buttonVariants };
