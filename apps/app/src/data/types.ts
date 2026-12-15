import type { Locale } from "@freemadeira/i18n";
import type { ImageSource } from "expo-image";

/** A photo: a bundled asset now, a URL with a blurhash from the API later. */
export type Photo = ImageSource | number;

/**
 * What the app shows, as the API will serve it: translated fields already
 * in the requested locale, dates as ISO strings, money in sats. Screens
 * format; they never translate content.
 */

export type ContentLanguage = Locale;

/** A point on the dot map of Madeira, in the island artwork's units. */
export interface MapPoint {
  x: number;
  y: number;
}

export type PlaceCategory =
  | "activities"
  | "bar"
  | "cafe"
  | "restaurant"
  | "services"
  | "shop"
  | "stay"
  | "tours"
  | "wellness";

export interface Place {
  address: string;
  category: PlaceCategory;
  /** Where it really is, for directions. */
  coordinates: { lat: number; lng: number };
  /** "Café", "Guesthouse": the category in the requested language. */
  categoryLabel: string;
  description: string;
  id: string;
  /** Lightning, on-chain, or both. */
  lightning: boolean;
  location: MapPoint;
  name: string;
  onchain: boolean;
  /** Opening hours, one short line. */
  hours: string;
  photos: readonly Photo[];
  rating: { average: number; count: number };
  staffPick: boolean;
  town: string;
  website?: string;
}

export interface Review {
  author: Profile;
  body: string;
  /** ISO date. */
  date: string;
  id: string;
  photo?: Photo;
  placeId: string;
  rating: number;
  title: string;
}

export type EventKind = "bitcoin-walk" | "meetup" | "other" | "workshop";

export interface AppEvent {
  description: string;
  /** ISO date-time. */
  end: string;
  id: string;
  image?: Photo;
  kind: EventKind;
  /** "Meetup", "Bitcoin Walk" */
  kindLabel: string;
  /** e.g. the Satlantis page. */
  link?: string;
  location: { address: string; name: string };
  /** ISO date-time. */
  start: string;
  summary: string;
  title: string;
}

export interface Announcement {
  id: string;
  link?: { label: string; url: string };
  text: string;
  title: string;
}

export interface Fact {
  id: string;
  source?: string;
  text: string;
}

export interface Talk {
  cover?: Photo;
  /** ISO date of the meetup. */
  date: string;
  description: string;
  id: string;
  language: ContentLanguage;
  learnings: readonly string[];
  slidesUrl: string;
  speaker?: string;
  title: string;
}

export type ResourceType = "course" | "presentation";
export type ResourceLevel = "beginner" | "intermediate";

export interface Resource {
  description: string;
  durationMinutes: number;
  id: string;
  language: ContentLanguage;
  level: ResourceLevel;
  source: string;
  title: string;
  type: ResourceType;
  url: string;
}

export interface Homegrown {
  /** A brand colour for its monogram, until logos come from freehub. */
  color: string;
  description: string;
  id: string;
  name: string;
  url: string;
}

export interface BitcoinDay {
  /** "MM-DD" */
  date: string;
  name: string;
}

/** Rules admins set in freehub. */
export interface AppSettings {
  bitcoinDays: readonly BitcoinDay[];
  /** How far back "Latest" reaches, in days. */
  latestDays: number;
  listing: {
    activeDays: number;
    feeSats: number;
    freeSlots: number;
    photosMax: number;
  };
  lightningAddress: string;
  geyserUrl: string;
  xp: Record<XpAction, number>;
}

export interface Stats {
  events: number;
  listings: number;
  news: number;
  spots: number;
}

/** Everything Home, Knowledge and Info need, in one response. */
export interface Bundle {
  announcements: readonly Announcement[];
  events: readonly AppEvent[];
  facts: readonly Fact[];
  /** Place ids, in order. */
  featured: readonly string[];
  homegrown: readonly Homegrown[];
  places: readonly Place[];
  /** Euros per bitcoin. */
  rate: number;
  resources: readonly Resource[];
  settings: AppSettings;
  stats: Stats;
  talks: readonly Talk[];
}

export interface Profile {
  /** A colour for the monogram when there's no picture. */
  color: string;
  /** Stable id: a chat's route param (/messages/[id]). The pubkey, later. */
  id: string;
  name: string;
  npub: string;
  picture?: Photo;
}

export type ListingCategory =
  | "books"
  | "clothing"
  | "cosmetics"
  | "food"
  | "other"
  | "services"
  | "tech"
  | "tools";

export type ListingCondition = "new" | "used";

export type ListingStatus =
  | "active"
  | "deactivated"
  | "expired"
  | "pending"
  | "rejected";

export interface MeetingPlace extends MapPoint {
  name: string;
}

export interface Listing {
  /** ISO date, once approved. */
  activeFrom?: string;
  activeUntil?: string;
  category: ListingCategory;
  categoryLabel: string;
  condition: ListingCondition;
  /** ISO date. */
  createdAt: string;
  description: string;
  id: string;
  meetingPlaces: readonly MeetingPlace[];
  /** Messages about it; shown on the person's own listings. */
  messageCount: number;
  mine: boolean;
  photos: readonly Photo[];
  priceSats: number;
  seller: Profile;
  status: ListingStatus;
  title: string;
}

export interface ListingQuery {
  category?: ListingCategory;
  condition?: ListingCondition;
  /** Only those posted in the last `latestDays`. */
  latest?: boolean;
  search?: string;
}

export interface ListingDraft {
  category: ListingCategory;
  condition: ListingCondition;
  description: string;
  meetingPlaces: readonly MeetingPlace[];
  photos: readonly Photo[];
  priceSats: number;
  title: string;
}

export interface Conversation {
  /** The other person, as the chat's route param. */
  id: string;
  /** The listing it's about. */
  listing?: { id: string; photo?: Photo; title: string };
  lastMessage: string;
  /** ISO date-time. */
  lastAt: string;
  peer: Profile;
  unread: number;
}

export interface Message {
  /** ISO date-time. */
  at: string;
  fromMe: boolean;
  id: string;
  text: string;
}

export type NotificationKind =
  | "announcement"
  | "event"
  | "featured"
  | "keys"
  | "listing"
  | "merchants"
  | "message"
  | "xp";

export interface AppNotification {
  /** ISO date-time. */
  at: string;
  body: string;
  /** An app path to open, like "/place/miradouro". */
  href?: string;
  id: string;
  kind: NotificationKind;
  /** Only for signed-in people. */
  personal: boolean;
  read: boolean;
  title: string;
}

export type XpAction =
  | "invite"
  | "listing"
  | "meetup"
  | "review"
  | "reviewPhoto"
  | "suggestion"
  | "walk";

export interface XpEntry {
  action: XpAction;
  /** ISO date-time. */
  at: string;
  id: string;
  /** What it was for: "Review of Miradouro Café". */
  label: string;
  points: number;
}

export interface Me {
  history: readonly XpEntry[];
  listingsPosted: number;
  quota: { free: number; used: number };
  unreadMessages: number;
  xp: number;
}

export type InvoiceStatus = "expired" | "paid" | "pending";

export interface Invoice {
  amountSats: number;
  bolt11: string;
  id: string;
}

export interface ReviewDraft {
  body: string;
  photo?: Photo;
  placeId: string;
  rating: number;
  title: string;
}

export interface SuggestionDraft {
  category: PlaceCategory;
  location?: MapPoint;
  name: string;
  note: string;
}
