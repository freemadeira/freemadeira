import type {
  ContentLanguage,
  Resource,
  ResourceLevel,
  ResourceType,
  Talk,
} from "../../data/types.ts";

/**
 * Knowledge's filter bar. `null` is "all". Talks from the meetups count as
 * presentations and have no level: choosing courses hides them, choosing a
 * level doesn't.
 */
export interface KnowledgeFilters {
  language: ContentLanguage | null;
  level: ResourceLevel | null;
  search: string;
  type: ResourceType | null;
}

export const NO_FILTERS: KnowledgeFilters = {
  language: null,
  level: null,
  search: "",
  type: null,
};

/** Lower case, without accents: "Autocustódia" → "autocustodia". */
const fold = (value: string) =>
  value
    .normalize("NFD")
    .replaceAll(/[̀-ͯ]/gu, "")
    .toLowerCase();

/** The words of a search, for matching and for highlighting. */
export const searchTerms = (search: string): string[] =>
  search
    .trim()
    .split(/\s+/u)
    .filter((term) => term.length > 0);

/** Every word searched for is in one of the fields. */
const matches = (terms: readonly string[], fields: readonly string[]) => {
  if (terms.length === 0) {
    return true;
  }
  const haystack = fold(fields.join(" "));
  return terms.every((term) => haystack.includes(fold(term)));
};

export const filterTalks = (
  talks: readonly Talk[],
  filters: KnowledgeFilters
): Talk[] => {
  const terms = searchTerms(filters.search);
  return talks.filter(
    (talk) =>
      filters.type !== "course" &&
      (filters.language === null || talk.language === filters.language) &&
      matches(terms, [talk.title, talk.description])
  );
};

export const filterResources = (
  resources: readonly Resource[],
  filters: KnowledgeFilters
): Resource[] => {
  const terms = searchTerms(filters.search);
  return resources.filter(
    (resource) =>
      (filters.type === null || resource.type === filters.type) &&
      (filters.level === null || resource.level === filters.level) &&
      (filters.language === null || resource.language === filters.language) &&
      matches(terms, [resource.title, resource.description])
  );
};

/**
 * The language the filter starts on: the app's, when there is something in
 * it, or all of them.
 */
export const defaultLanguage = (
  locale: ContentLanguage,
  items: readonly { language: ContentLanguage }[]
): ContentLanguage | null =>
  items.some((item) => item.language === locale) ? locale : null;
