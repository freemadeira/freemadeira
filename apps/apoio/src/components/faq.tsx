import { useMemo, useState } from "react";

/** A question, with a link to the guide page its answer comes from. */
export interface FaqItem {
  answer: string;
  category: string;
  page?: { href: string; title: string };
  question: string;
}

export interface FaqLabels {
  all: string;
  many: string;
  none: string;
  one: string;
  readMore: string;
  search: string;
  searchAll: string;
  searchLabel: string;
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replaceAll(/[\u0300-\u036F]/gu, "")
    .toLowerCase();

const chip = (on: boolean) =>
  `h-9 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-[background-color,color,scale] duration-180 ease-brand active:scale-[0.98] ${on ? "bg-fg text-page" : "bg-surface-2 hover:bg-[color-mix(in_oklab,var(--surface-2),var(--fg)_6%)]"}`;

interface Props {
  categories: readonly string[];
  items: FaqItem[];
  labels: FaqLabels;
}

export function Faq({ categories, items, labels }: Props) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("");
  const shown = useMemo(() => {
    const words = fold(query).split(/\s+/u).filter(Boolean);
    return items.filter(
      (item) =>
        (!cat || item.category === cat) &&
        words.every((w) => fold(`${item.question} ${item.answer}`).includes(w))
    );
  }, [items, query, cat]);

  return (
    <>
      <div className="relative">
        <svg
          aria-hidden="true"
          className="text-subtle pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.75"
          viewBox="0 0 24 24"
        >
          <path d="m21 21-4.34-4.34" />
          <circle cx="11" cy="11" r="8" />
        </svg>
        <input
          className="apoio-search placeholder:text-subtle rounded-input bg-surface-2 h-13 w-full pr-5 pl-13 text-base transition-shadow duration-180 outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--fg)]"
          type="search"
          placeholder={labels.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={labels.searchLabel}
        />
      </div>
      {/* On a phone the topics scroll sideways rather than wrapping. */}
      <div className="no-scrollbar -mx-4 mt-5 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <button
          type="button"
          aria-pressed={!cat}
          className={chip(!cat)}
          onClick={() => setCat("")}
        >
          {labels.all}
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            className={chip(cat === c)}
            onClick={() => setCat(cat === c ? "" : c)}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="text-subtle text-[15px]" aria-live="polite">
        {shown.length} {shown.length === 1 ? labels.one : labels.many}
      </p>
      {shown.length > 0 ? (
        <div className="mt-4">
          {shown.map((item) => (
            <details key={item.question} className="border-line border-b">
              <summary className="hover:text-subtle flex cursor-pointer items-start justify-between gap-6 py-5 text-lg leading-snug font-semibold tracking-[-0.01em] transition-colors">
                {item.question}
                <svg
                  aria-hidden="true"
                  className="apoio-chevron text-subtle ease-brand mt-0.5 size-5 shrink-0 transition-[rotate] duration-280"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.75"
                  viewBox="0 0 24 24"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <p className="mb-4 max-w-[60ch] leading-relaxed">{item.answer}</p>
              {item.page && (
                <p className="mb-6">
                  <a className="link-brand font-medium" href={item.page.href}>
                    {labels.readMore} {item.page.title}
                  </a>
                </p>
              )}
            </details>
          ))}
        </div>
      ) : (
        <div className="my-4">
          {/* A topic can hide the answer: offer to look in all of them. */}
          {cat && (
            <button
              type="button"
              className="link-brand mb-3 font-medium"
              onClick={() => setCat("")}
            >
              {labels.searchAll}
            </button>
          )}
          <p>{labels.none}</p>
        </div>
      )}
    </>
  );
}
