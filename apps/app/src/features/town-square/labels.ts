import type { Locale } from "@freemadeira/i18n";
import type { LucideIcon } from "lucide-react-native";
import BookOpen from "lucide-react-native/icons/book-open";
import Handshake from "lucide-react-native/icons/handshake";
import Laptop from "lucide-react-native/icons/laptop";
import Package from "lucide-react-native/icons/package";
import Shirt from "lucide-react-native/icons/shirt";
import Sparkles from "lucide-react-native/icons/sparkles";
import UtensilsCrossed from "lucide-react-native/icons/utensils-crossed";
import Wrench from "lucide-react-native/icons/wrench";

import type { TagTone } from "@/components/tag";
// Labels only, until the categories come from freehub's settings.
import { LISTING_CATEGORY_LABELS } from "@/data/mock/listings";
import type {
  ListingCategory,
  ListingCondition,
  ListingStatus,
} from "@/data/types";
import { eventDate } from "@/lib/format";
import { m } from "@/paraglide/messages.js";

/** Town Square's categories, in the spec's order. */
export const LISTING_CATEGORIES: readonly ListingCategory[] = [
  "services",
  "food",
  "clothing",
  "cosmetics",
  "books",
  "tech",
  "tools",
  "other",
];

export const CATEGORY_ICONS: Record<ListingCategory, LucideIcon> = {
  books: BookOpen,
  clothing: Shirt,
  cosmetics: Sparkles,
  food: UtensilsCrossed,
  other: Package,
  services: Handshake,
  tech: Laptop,
  tools: Wrench,
};

export const categoryLabel = (category: ListingCategory, locale: Locale) =>
  LISTING_CATEGORY_LABELS[category][locale];

export const conditionLabel = (condition: ListingCondition, locale: Locale) =>
  condition === "new"
    ? m.ts_condition_new({}, { locale })
    : m.ts_condition_used({}, { locale });

const STATUS: Record<
  ListingStatus,
  { label: (locale: Locale) => string; tone: TagTone }
> = {
  active: {
    label: (locale) => m.ts_status_active({}, { locale }),
    tone: "success",
  },
  deactivated: {
    label: (locale) => m.ts_status_deactivated({}, { locale }),
    tone: "muted",
  },
  expired: {
    label: (locale) => m.ts_status_expired({}, { locale }),
    tone: "muted",
  },
  pending: {
    label: (locale) => m.ts_status_pending({}, { locale }),
    tone: "sun",
  },
  rejected: {
    label: (locale) => m.ts_status_rejected({}, { locale }),
    tone: "danger",
  },
};

/** A listing's state as a tag: its words and its colour. */
export const statusTag = (status: ListingStatus, locale: Locale) => ({
  label: STATUS[status].label(locale),
  tone: STATUS[status].tone,
});

/** "27 Dec", for cards. */
export const dayMonth = (iso: string, locale: Locale) => {
  const { day, month } = eventDate(iso, locale);
  return `${day} ${month}`;
};
