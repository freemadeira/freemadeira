import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@freemadeira/ui/components/dialog";
import { ArrowRight, XIcon } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  bio: string;
  closeLabel: string;
  name: string;
  /** An optimised portrait from getImage(). */
  picture?: { src: string; srcset: string };
  /** The person's social links, rendered by Astro. */
  socials?: ReactNode;
  triggerLabel: string;
}

/** "Read X's full bio", opening the bio in a dialog. */
export default function PersonBio(props: Props) {
  return (
    <Dialog>
      <DialogTrigger className="mt-1 w-fit cursor-pointer text-left font-medium">
        <span className="link-brand">{props.triggerLabel}</span>
        {/* In the text, so it follows the last word when the label wraps. */}
        <span className="whitespace-nowrap">
          {"\u00A0"}
          <ArrowRight
            aria-hidden="true"
            className="ml-0.5 inline size-4 align-[-0.15em]"
            strokeWidth={2}
          />
        </span>
      </DialogTrigger>
      {/* A sheet along the bottom on phones, a centred panel from sm up. */}
      <DialogContent
        className="no-scrollbar bg-page text-fg ring-line rounded-t-card sm:rounded-card top-auto bottom-0 block max-h-[80vh] max-w-full translate-y-0 overflow-auto rounded-none px-5 pt-0 pb-16 text-left text-base shadow-none ring-1 sm:top-1/2 sm:bottom-auto sm:max-w-[min(64rem,calc(100%-4rem))] sm:-translate-y-1/2 sm:py-8 sm:pl-8"
        showCloseButton={false}
      >
        <div className="bg-page sticky top-0 z-20 pt-4 pb-3 text-right sm:absolute sm:top-4 sm:right-4 sm:bg-transparent sm:py-1">
          <DialogClose className="hover:bg-surface-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors">
            <XIcon aria-hidden="true" className="size-6" strokeWidth={1.75} />
            <span className="sr-only">{props.closeLabel}</span>
          </DialogClose>
        </div>
        <div className="flex flex-col items-start gap-8 sm:flex-row">
          {props.picture && (
            <img
              alt=""
              className="rounded-card aspect-square w-full min-w-0 object-cover sm:w-1/3"
              sizes="(max-width: 640px) 100vw, 33vw"
              src={props.picture.src}
              srcSet={props.picture.srcset}
            />
          )}
          <div className={props.picture ? "sm:max-w-2/3" : undefined}>
            {/* Pinned under the close button while the bio scrolls on phones;
                from sm up, the bio and links scroll beneath it, in a box that
                leaves the dialog (80vh) room for its padding and the title,
                so on a short screen only the bio scrolls. */}
            <DialogTitle className="bg-page sticky top-14 z-10 w-full sm:absolute sm:w-auto sm:pb-10">
              {/* On its own element: the title's text-base would win. */}
              <span className="text-h2 block">{props.name}</span>
            </DialogTitle>
            <div className="sm:mt-27 sm:max-h-[min(24rem,80vh_-_10.75rem)] sm:[scrollbar-width:thin] sm:overflow-auto sm:pr-8">
              <p className="text-subtle py-8 text-lg text-pretty sm:pt-0 sm:pb-10">
                {props.bio}
              </p>
              {props.socials}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
