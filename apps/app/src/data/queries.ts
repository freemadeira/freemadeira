import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";

import { mockSource } from "@/data/mock/source";
import type { DataSource } from "@/data/source";
import type {
  Bundle,
  ListingDraft,
  ListingQuery,
  ReviewDraft,
  SuggestionDraft,
} from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { dayOfYear } from "@/lib/format";
import { useDev } from "@/stores/dev";
import { useSession, useSignedIn } from "@/stores/session";

/**
 * The hooks screens read data through. Phase 0 reads the mock source; the
 * API source drops in here later.
 */
const source: DataSource = mockSource;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 60_000 },
  },
});

/** Changes whenever the dev menu swaps the fake data, so every query refetches. */
const useDataKey = () => {
  const locale = useLocale();
  const dataset = useDev((state) => state.dataset);
  return [locale, dataset] as const;
};

/**
 * Everything Home, Knowledge and Info need. Never loading: it starts from
 * the bundle that ships with the app and refreshes in the background.
 */
export function useBundle(): Bundle {
  const [locale, dataset] = useDataKey();
  const { data } = useQuery({
    initialData: () => source.seed(locale),
    initialDataUpdatedAt: 0,
    queryFn: () => source.bundle(locale),
    queryKey: ["bundle", locale, dataset],
  });
  return data;
}

export const usePlace = (id: string) =>
  useBundle().places.find((place) => place.id === id) ?? null;

export const useEvent = (id: string) =>
  useBundle().events.find((event) => event.id === id) ?? null;

export const useTalk = (id: string) =>
  useBundle().talks.find((talk) => talk.id === id) ?? null;

export const useResource = (id: string) =>
  useBundle().resources.find((resource) => resource.id === id) ?? null;

/** Today's fact, picked by the date so it works offline and is the same all day. */
export function useFactOfTheDay() {
  const { facts } = useBundle();
  if (facts.length === 0) {
    return null;
  }
  return facts[dayOfYear() % facts.length] ?? null;
}

export function useNotifications() {
  const [locale, dataset] = useDataKey();
  const signedIn = useSignedIn();
  return useQuery({
    queryFn: () => source.notifications(locale),
    queryKey: ["notifications", locale, dataset, signedIn],
  });
}

export const useUnreadNotifications = () =>
  (useNotifications().data ?? []).filter((each) => !each.read).length;

export function useReviews(placeId: string) {
  const [locale, dataset] = useDataKey();
  return useQuery({
    queryFn: () => source.reviews(placeId, locale),
    queryKey: ["reviews", placeId, locale, dataset],
  });
}

export function useListings(query: ListingQuery) {
  const [locale, dataset] = useDataKey();
  return useQuery({
    placeholderData: (previous) => previous,
    queryFn: () => source.listings(query, locale),
    queryKey: ["listings", query, locale, dataset],
  });
}

export function useListing(id: string) {
  const [locale, dataset] = useDataKey();
  return useQuery({
    queryFn: () => source.listing(id, locale),
    queryKey: ["listing", id, locale, dataset],
  });
}

export function useMyListings() {
  const [locale, dataset] = useDataKey();
  const signedIn = useSignedIn();
  return useQuery({
    enabled: signedIn,
    queryFn: () => source.myListings(locale),
    queryKey: ["my-listings", locale, dataset],
  });
}

/** XP, its history, the listing quota and unread messages; only when signed in. */
export function useMe() {
  const [locale, dataset] = useDataKey();
  const signedIn = useSignedIn();
  return useQuery({
    enabled: signedIn,
    queryFn: () => source.me(locale),
    queryKey: ["me", locale, dataset],
  });
}

export function useConversations() {
  const [locale, dataset] = useDataKey();
  const signedIn = useSignedIn();
  return useQuery({
    enabled: signedIn,
    queryFn: () => source.conversations(locale),
    queryKey: ["conversations", locale, dataset],
  });
}

export function useMessages(peer: string) {
  const [locale, dataset] = useDataKey();
  return useQuery({
    queryFn: () => source.messages(peer, locale),
    queryKey: ["messages", peer, locale, dataset],
  });
}

/** Marks a chat read once it's open, and clears its badges. */
export function useMarkRead(peer: string) {
  const client = useQueryClient();
  const signedIn = useSignedIn();
  const { mutate } = useMutation({
    mutationFn: () => source.markRead(peer),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["conversations"] });
      client.invalidateQueries({ queryKey: ["me"] });
    },
  });
  useEffect(() => {
    if (signedIn) {
      mutate();
    }
  }, [mutate, signedIn]);
}

export function useSendMessage(peer: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => source.sendMessage(peer, text),
    onSettled: () => {
      client.invalidateQueries({ queryKey: ["messages", peer] });
      client.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function usePublishListing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ draft, id }: { draft: ListingDraft; id?: string }) =>
      source.publishListing(draft, id),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["my-listings"] });
      client.invalidateQueries({ queryKey: ["listing"] });
      client.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useListingStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      id,
    }: {
      action: "activate" | "deactivate" | "delete";
      id: string;
    }) => source.setListingStatus(id, action),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["my-listings"] });
      client.invalidateQueries({ queryKey: ["listings"] });
      client.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useAddReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (draft: ReviewDraft) => source.addReview(draft),
    onSuccess: (_result, draft) => {
      client.invalidateQueries({ queryKey: ["reviews", draft.placeId] });
      client.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useSuggestBusiness() {
  return useMutation({
    mutationFn: (draft: SuggestionDraft) => source.suggestBusiness(draft),
  });
}

export function useReport() {
  return useMutation({
    mutationFn: ({
      listingId,
      reason,
    }: {
      listingId: string;
      reason: string;
    }) => source.report(listingId, reason),
  });
}

export function useDonationInvoice() {
  return useMutation({
    mutationFn: ({ amount, note }: { amount: number; note: string }) =>
      source.donationInvoice(amount, note),
  });
}

export function useListingFeeInvoice() {
  return useMutation({ mutationFn: () => source.listingFeeInvoice() });
}

/** Polls an invoice every second until it's paid or gone. */
export function useInvoiceStatus(id: string | null) {
  return useQuery({
    enabled: id !== null,
    queryFn: () => source.invoiceStatus(id ?? ""),
    queryKey: ["invoice", id],
    refetchInterval: (query) =>
      query.state.data === "pending" || query.state.data === undefined
        ? 1000
        : false,
    staleTime: 0,
  });
}

/** Whether a place is pinned, and a toggle; favourites live on the device for now. */
export function useFavourite(placeId: string) {
  const pinned = useSession((state) => state.favourites.includes(placeId));
  const toggle = useSession((state) => state.toggleFavourite);
  return { pinned, toggle: () => toggle(placeId) };
}
