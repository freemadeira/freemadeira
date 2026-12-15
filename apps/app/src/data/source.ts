import type { Locale } from "@freemadeira/i18n";

import type {
  AppNotification,
  Bundle,
  Conversation,
  Invoice,
  InvoiceStatus,
  Listing,
  ListingDraft,
  ListingQuery,
  Me,
  Message,
  Review,
  ReviewDraft,
  SuggestionDraft,
} from "@/data/types";

/**
 * Where the app's data comes from. Phase 0 serves fixtures
 * (`src/data/mock`); the API implements the same interface later, so
 * switching is one provider change. Screens never call it directly: they
 * use the hooks in `src/data/queries.ts`.
 */
export interface DataSource {
  addReview: (draft: ReviewDraft) => Promise<{ points: number }>;
  bundle: (locale: Locale) => Promise<Bundle>;
  conversations: (locale: Locale) => Promise<readonly Conversation[]>;
  /** A Lightning invoice for a donation, through LNURL-pay. */
  donationInvoice: (amountSats: number, note: string) => Promise<Invoice>;
  invoiceStatus: (id: string) => Promise<InvoiceStatus>;
  listing: (id: string, locale: Locale) => Promise<Listing | null>;
  /** Marks a chat as read, once it's opened. */
  markRead: (peer: string) => Promise<void>;
  listings: (
    query: ListingQuery,
    locale: Locale
  ) => Promise<readonly Listing[]>;
  me: (locale: Locale) => Promise<Me>;
  messages: (peer: string, locale: Locale) => Promise<readonly Message[]>;
  myListings: (locale: Locale) => Promise<readonly Listing[]>;
  notifications: (locale: Locale) => Promise<readonly AppNotification[]>;
  /** An invoice for a paid listing slot, past the free quota. */
  listingFeeInvoice: () => Promise<Invoice>;
  publishListing: (draft: ListingDraft, id?: string) => Promise<{ id: string }>;
  reviews: (placeId: string, locale: Locale) => Promise<readonly Review[]>;
  /** The bundle that ships with the app, for a first launch offline. */
  seed: (locale: Locale) => Bundle;
  sendMessage: (peer: string, text: string) => Promise<Message>;
  setListingStatus: (
    id: string,
    action: "activate" | "deactivate" | "delete"
  ) => Promise<void>;
  suggestBusiness: (draft: SuggestionDraft) => Promise<void>;
  report: (listingId: string, reason: string) => Promise<void>;
}
