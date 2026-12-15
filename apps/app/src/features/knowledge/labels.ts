import type { Locale } from "@freemadeira/i18n";

import type {
  ContentLanguage,
  ResourceLevel,
  ResourceType,
} from "@/data/types";
import { m } from "@/paraglide/messages.js";

/** "PT", "EN": the language a talk or a resource is in. */
export const languageTag = (language: ContentLanguage, locale: Locale) =>
  language === "pt" ? m.lang_pt({}, { locale }) : m.lang_en({}, { locale });

export const levelLabel = (level: ResourceLevel, locale: Locale) =>
  level === "beginner"
    ? m.kn_level_beginner({}, { locale })
    : m.kn_level_intermediate({}, { locale });

/** One course, one presentation: for a tile or a sheet. */
export const typeLabel = (type: ResourceType, locale: Locale) =>
  type === "course"
    ? m.kn_type_course_one({}, { locale })
    : m.kn_type_presentation_one({}, { locale });

/** "1 result", "12 results" */
export const resultCount = (count: number, locale: Locale) =>
  count === 1
    ? m.kn_results_one({}, { locale })
    : m.kn_results_other({ count }, { locale });
