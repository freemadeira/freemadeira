import { Disclosure } from "./disclosure";

export interface GalleryIndexSection {
  pills: { id: string; label: string }[];
  title: string;
}

interface PhotoGalleryIndexProps {
  sections: GalleryIndexSection[];
}

/** Conference and satellite events, each opening onto links to its albums. */
export function PhotoGalleryIndex({ sections }: PhotoGalleryIndexProps) {
  return (
    // Tailwind 3's space-y and divide-y: the line above each row, after the gap.
    <div className="[&>*+*]:border-line mt-4 [&>*+*]:mt-2 [&>*+*]:border-t">
      {sections.map(({ pills, title }) => (
        <Disclosure
          key={title}
          keepMounted
          className="pb-6"
          panelClassName="pr-12"
          summary={<span className="text-h3">{title}</span>}
        >
          <ul className="mt-6 mb-2 flex list-none flex-wrap gap-2">
            {pills.map((pill) => (
              <li key={pill.id}>
                <a
                  href={`#${pill.id}`}
                  className="bg-surface-2 ease-brand hover:bg-sun hover:text-ink inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors duration-[180ms] active:scale-[0.98]"
                >
                  {pill.label}
                </a>
              </li>
            ))}
          </ul>
        </Disclosure>
      ))}
    </div>
  );
}
