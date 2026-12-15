import type { Locale } from "@freemadeira/i18n";

import {
  conversationFixtures,
  notificationFixtures,
  reviewFixtures,
  settingsFixture,
  xpFixtures,
} from "@/data/mock/community";
import { EVENT_KIND_LABELS, eventFixtures } from "@/data/mock/events";
import { ago } from "@/data/mock/helpers";
import type { Localized } from "@/data/mock/helpers";
import {
  announcementFixtures,
  factFixtures,
  homegrownFixtures,
  resourceFixtures,
  SLIDES_URL,
  talkFixtures,
} from "@/data/mock/knowledge";
import {
  LISTING_CATEGORY_LABELS,
  listingDates,
  listingFixtures,
} from "@/data/mock/listings";
import type { ListingFixture } from "@/data/mock/listings";
import { mockMe } from "@/data/mock/people";
import {
  CATEGORY_LABELS,
  featuredIds,
  placeCoordinates,
  placeFixtures,
  placeLocation,
} from "@/data/mock/places";
import type { DataSource } from "@/data/source";
import type {
  AppNotification,
  Bundle,
  Conversation,
  Listing,
  ListingDraft,
  Message,
  Place,
  Review,
  XpEntry,
} from "@/data/types";
import { sorted } from "@/lib/sorted";
import { useDev } from "@/stores/dev";
import { useSession } from "@/stores/session";

/**
 * The phase-0 data source: fixtures, localized on the way out, with writes
 * kept in memory. The dev menu sets its latency and swaps in empty or
 * worst-case data.
 */

const RATE_EUR_PER_BTC = 87_450;
/** A fake invoice is "paid" this long after it's made. */
const PAY_AFTER_MS = 6000;

const t = (field: Localized, locale: Locale) => field[locale];

const wait = <T>(value: T): Promise<T> => {
  const { latency } = useDev.getState();
  // oxlint-disable-next-line promise/avoid-new -- timers have no promise API in React Native
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), latency);
  });
};

const dataset = () => useDev.getState().dataset;

const LONG = " and Everything Else You Might Need On The Island";
const worst = (text: string) => `${text}${LONG}`;

// In-memory writes.
const state = {
  invoices: new Map<string, number>(),
  listings: [...listingFixtures] as ListingFixture[],
  messages: new Map<string, Message[]>(),
  nextId: 1,
  /** Chats opened since launch: their unread count is 0. */
  read: new Set<string>(),
  reviews: [] as Review[],
  xp: [] as XpEntry[],
};
const newId = (prefix: string) => {
  state.nextId += 1;
  return `${prefix}-${state.nextId}`;
};

const toPlace = (
  fixture: (typeof placeFixtures)[number],
  locale: Locale
): Place => ({
  address: fixture.address,
  category: fixture.category,
  categoryLabel: t(CATEGORY_LABELS[fixture.category], locale),
  coordinates: placeCoordinates(fixture),
  description: t(fixture.description, locale),
  hours: t(fixture.hours, locale),
  id: fixture.id,
  lightning: fixture.lightning,
  location: placeLocation(fixture),
  name: dataset() === "worst" ? worst(fixture.name) : fixture.name,
  onchain: fixture.onchain,
  photos: dataset() === "worst" ? [] : fixture.photos,
  rating: fixture.rating,
  staffPick: fixture.staffPick,
  town: fixture.townName,
  website: fixture.website,
});

const toListing = (fixture: ListingFixture, locale: Locale): Listing => ({
  ...listingDates(fixture),
  category: fixture.category,
  categoryLabel: t(LISTING_CATEGORY_LABELS[fixture.category], locale),
  condition: fixture.condition,
  description: t(fixture.description, locale),
  id: fixture.id,
  meetingPlaces: fixture.meetingPlaces,
  messageCount: fixture.messageCount,
  mine: fixture.seller === mockMe,
  photos: fixture.photos,
  priceSats: dataset() === "worst" ? 2_100_000_000 : fixture.priceSats,
  seller: fixture.seller,
  status: fixture.status,
  title:
    dataset() === "worst"
      ? worst(t(fixture.title, locale))
      : t(fixture.title, locale),
});

const buildBundle = (locale: Locale): Bundle => {
  const settings = {
    ...settingsFixture,
    bitcoinDays: settingsFixture.bitcoinDays.map((day) => ({
      date: day.date,
      name: t(day.name, locale),
    })),
  };
  if (dataset() === "empty") {
    return {
      announcements: [],
      events: [],
      facts: [],
      featured: [],
      homegrown: [],
      places: [],
      rate: RATE_EUR_PER_BTC,
      resources: [],
      settings,
      stats: { events: 0, listings: 0, news: 0, spots: 0 },
      talks: [],
    };
  }
  const places = placeFixtures.map((fixture) => toPlace(fixture, locale));
  const events = eventFixtures.map((fixture) => ({
    description: t(fixture.description, locale),
    end: fixture.end,
    id: fixture.id,
    image: fixture.image,
    kind: fixture.kind,
    kindLabel: t(EVENT_KIND_LABELS[fixture.kind], locale),
    link: fixture.link,
    location: fixture.location,
    start: fixture.start,
    summary: t(fixture.summary, locale),
    title:
      dataset() === "worst"
        ? worst(t(fixture.title, locale))
        : t(fixture.title, locale),
  }));
  const announcements = announcementFixtures.map((fixture) => ({
    id: fixture.id,
    link: fixture.link
      ? { label: t(fixture.link.label, locale), url: fixture.link.url }
      : undefined,
    text: t(fixture.text, locale),
    title: t(fixture.title, locale),
  }));
  const active = state.listings.filter((each) => each.status === "active");
  const big = dataset() === "worst";
  return {
    announcements,
    events,
    facts: factFixtures.map((fixture) => ({
      id: fixture.id,
      source: fixture.source,
      text: t(fixture.text, locale),
    })),
    featured: featuredIds,
    homegrown: homegrownFixtures.map((fixture) => ({
      color: fixture.color,
      description: t(fixture.description, locale),
      id: fixture.id,
      name: fixture.name,
      url: fixture.url,
    })),
    places,
    rate: RATE_EUR_PER_BTC,
    resources: resourceFixtures.map((fixture) => ({
      ...fixture,
      description: t(fixture.description, locale),
    })),
    settings,
    stats: {
      events: big ? 1284 : events.length,
      listings: big ? 99_999 : active.length,
      news: big ? 312 : announcements.length,
      spots: big ? 12_480 : places.length,
    },
    talks: talkFixtures.map((fixture) => ({
      cover: fixture.cover,
      date: fixture.date,
      description: t(fixture.description, locale),
      id: fixture.id,
      language: fixture.language,
      learnings: fixture.learnings.map((each) => t(each, locale)),
      slidesUrl: SLIDES_URL,
      speaker: fixture.speaker,
      title: fixture.title,
    })),
  };
};

const fold = (value: string) =>
  value
    .normalize("NFD")
    .replaceAll(/[̀-ͯ]/gu, "")
    .toLowerCase();

const LATEST_DAYS = settingsFixture.latestDays;

const messagesOf = (peer: string, locale: Locale): Message[] => {
  const existing = state.messages.get(peer);
  if (existing) {
    return existing;
  }
  const fixture = conversationFixtures.find((each) => each.id === peer);
  const built = (fixture?.messages ?? []).map((message, index) => ({
    at: ago(message.minutesAgo),
    fromMe: message.fromMe,
    id: `${peer}-${index}`,
    text: t(message.text, locale),
  }));
  state.messages.set(peer, built);
  return built;
};

const xpHistory = (locale: Locale): XpEntry[] => [
  ...state.xp,
  ...xpFixtures.map((fixture) => ({
    action: fixture.action,
    at: ago(fixture.minutesAgo),
    id: fixture.id,
    label: t(fixture.label, locale),
    points: settingsFixture.xp[fixture.action],
  })),
];

const earn = (entry: Omit<XpEntry, "at" | "id">) => {
  state.xp.unshift({ ...entry, at: new Date().toISOString(), id: newId("xp") });
};

const signedIn = () => useSession.getState().account !== null;

export const mockSource: DataSource = {
  addReview: (draft) => {
    const points = draft.photo
      ? settingsFixture.xp.reviewPhoto
      : settingsFixture.xp.review;
    const { account } = useSession.getState();
    state.reviews.unshift({
      author: account?.profile ?? mockMe,
      body: draft.body,
      date: new Date().toISOString(),
      id: newId("review"),
      photo: draft.photo,
      placeId: draft.placeId,
      rating: draft.rating,
      title: draft.title,
    });
    const place = placeFixtures.find((each) => each.id === draft.placeId);
    earn({
      action: draft.photo ? "reviewPhoto" : "review",
      label: place?.name ?? draft.title,
      points,
    });
    return wait({ points });
  },

  bundle: (locale) => wait(buildBundle(locale)),

  conversations: (locale) => {
    if (dataset() === "empty") {
      return wait([]);
    }
    const conversations: Conversation[] = conversationFixtures.map(
      (fixture) => {
        const messages = messagesOf(fixture.id, locale);
        const last = messages.at(-1);
        const listing = state.listings.find(
          (each) => each.id === fixture.listingId
        );
        return {
          id: fixture.id,
          lastAt: last?.at ?? new Date().toISOString(),
          lastMessage: last?.text ?? "",
          listing: listing
            ? {
                id: listing.id,
                photo: listing.photos[0],
                title: t(listing.title, locale),
              }
            : undefined,
          peer: fixture.peer,
          unread: state.read.has(fixture.id) ? 0 : fixture.unread,
        };
      }
    );
    return wait(
      sorted(conversations, (a, b) => b.lastAt.localeCompare(a.lastAt))
    );
  },

  donationInvoice: (amountSats) => {
    const id = newId("invoice");
    state.invoices.set(id, Date.now());
    return wait({
      amountSats,
      bolt11: `lnbc${amountSats}n1p${id.replace("-", "")}qqsp5mock${"x".repeat(180)}`,
      id,
    });
  },

  invoiceStatus: (id) => {
    const created = state.invoices.get(id);
    if (created === undefined) {
      return wait("expired" as const);
    }
    return Promise.resolve(
      Date.now() - created > PAY_AFTER_MS
        ? ("paid" as const)
        : ("pending" as const)
    );
  },

  listing: (id, locale) => {
    const fixture = state.listings.find((each) => each.id === id);
    return wait(fixture ? toListing(fixture, locale) : null);
  },

  listingFeeInvoice: () =>
    mockSource.donationInvoice(settingsFixture.listing.feeSats, ""),

  listings: (query, locale) => {
    if (dataset() === "empty") {
      return wait([]);
    }
    const terms = fold(query.search ?? "")
      .split(/\s+/u)
      .filter(Boolean);
    const latestFrom = Date.now() - LATEST_DAYS * 24 * 3_600_000;
    const found = sorted(
      state.listings.filter((each) => each.status === "active"),
      (a, b) => a.daysAgo - b.daysAgo
    )
      .map((each) => toListing(each, locale))
      .filter((each) => !query.category || each.category === query.category)
      .filter((each) => !query.condition || each.condition === query.condition)
      .filter(
        (each) =>
          !query.latest || new Date(each.createdAt).getTime() >= latestFrom
      )
      .filter((each) => {
        const haystack = fold(`${each.title} ${each.description}`);
        return terms.every((term) => haystack.includes(term));
      });
    return wait(found);
  },

  markRead: (peer) => {
    state.read.add(peer);
    return Promise.resolve();
  },

  me: (locale) => {
    const history = dataset() === "empty" ? [] : xpHistory(locale);
    const mine = state.listings.filter((each) => each.seller === mockMe);
    return wait({
      history,
      listingsPosted: mine.length + 4,
      quota: {
        free: settingsFixture.listing.freeSlots,
        used: mine.filter(
          (each) => each.status === "active" || each.status === "pending"
        ).length,
      },
      unreadMessages: conversationFixtures.reduce(
        (sum, each) => sum + (state.read.has(each.id) ? 0 : each.unread),
        0
      ),
      xp: history.reduce((sum, each) => sum + each.points, 0),
    });
  },

  messages: (peer, locale) => wait([...messagesOf(peer, locale)]),

  myListings: (locale) =>
    wait(
      dataset() === "empty"
        ? []
        : state.listings
            .filter((each) => each.seller === mockMe)
            .map((each) => toListing(each, locale))
    ),

  notifications: (locale) => {
    if (dataset() === "empty") {
      return wait([]);
    }
    const all: AppNotification[] = notificationFixtures.map((fixture) => ({
      at: ago(fixture.minutesAgo),
      body: t(fixture.body, locale),
      href: fixture.href,
      id: fixture.id,
      kind: fixture.kind,
      personal: fixture.personal,
      read: fixture.read,
      title: t(fixture.title, locale),
    }));
    return wait(signedIn() ? all : all.filter((each) => !each.personal));
  },

  publishListing: (draft: ListingDraft, id) => {
    const listingId = id ?? newId("listing");
    const fixture: ListingFixture = {
      category: draft.category,
      condition: draft.condition,
      daysAgo: 0,
      description: { en: draft.description, pt: draft.description },
      id: listingId,
      meetingPlaces: draft.meetingPlaces,
      messageCount: 0,
      photos: draft.photos,
      priceSats: draft.priceSats,
      seller: mockMe,
      status: "pending",
      title: { en: draft.title, pt: draft.title },
    };
    const index = state.listings.findIndex((each) => each.id === listingId);
    if (index === -1) {
      state.listings.unshift(fixture);
    } else {
      state.listings[index] = fixture;
    }
    return wait({ id: listingId });
  },

  report: () => wait(undefined),

  reviews: (placeId, locale) => {
    const fixtures = reviewFixtures
      .filter((each) => each.placeId === placeId)
      .map((each) => ({
        author: each.author,
        body: t(each.body, locale),
        date: each.date,
        id: each.id,
        placeId: each.placeId,
        rating: each.rating,
        title: t(each.title, locale),
      }));
    return wait([
      ...state.reviews.filter((each) => each.placeId === placeId),
      ...fixtures,
    ]);
  },

  seed: (locale) => buildBundle(locale),

  sendMessage: (peer, text) => {
    const message: Message = {
      at: new Date().toISOString(),
      fromMe: true,
      id: newId("message"),
      text,
    };
    const thread = state.messages.get(peer) ?? [];
    thread.push(message);
    state.messages.set(peer, thread);
    return wait(message);
  },

  setListingStatus: (id, action) => {
    const index = state.listings.findIndex((each) => each.id === id);
    const fixture = state.listings[index];
    if (fixture) {
      if (action === "delete") {
        state.listings.splice(index, 1);
      } else {
        state.listings[index] = {
          ...fixture,
          activeDaysLeft:
            action === "activate"
              ? settingsFixture.listing.activeDays
              : undefined,
          status: action === "activate" ? "pending" : "deactivated",
        };
      }
    }
    return wait(undefined);
  },

  suggestBusiness: () => wait(undefined),
};
