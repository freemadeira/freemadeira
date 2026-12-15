import { useRouter } from "expo-router";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import Lock from "lucide-react-native/icons/lock";
import Plus from "lucide-react-native/icons/plus";
import SearchX from "lucide-react-native/icons/search-x";
import ShoppingBag from "lucide-react-native/icons/shopping-bag";
import { useDeferredValue, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated from "react-native-reanimated";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { SearchField } from "@/components/field";
import { Card } from "@/components/section";
import { SegmentedControl } from "@/components/segmented-control";
import { Skeleton } from "@/components/skeleton";
import { Text } from "@/components/text";
import { useBundle, useListings, useMe } from "@/data/queries";
import type {
  Listing,
  ListingCategory,
  ListingCondition,
  ListingQuery,
} from "@/data/types";
import {
  CATEGORY_ICONS,
  LISTING_CATEGORIES,
  categoryLabel,
} from "@/features/town-square/labels";
import { ListingCard } from "@/features/town-square/listing-card";
import { useOpenSignIn } from "@/features/town-square/use-open-sign-in";
import { useLocale } from "@/hooks/use-locale";
import { formatSats } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { useSignedIn } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

const GAP = 12;
/** Cards are at least this wide: two columns on a phone, more on a tablet. */
const MIN_CARD = 160;
/** Only the first few cards rise in; the rest are simply there. */
const STAGGERED = 6;

type Segment = "all" | "latest";
type ConditionFilter = "any" | ListingCondition;

const styles = StyleSheet.create({
  banner: { gap: 14 },
  bannerActions: { flexDirection: "row", gap: 10 },
  bannerHead: { alignItems: "center", flexDirection: "row", gap: 12 },
  bannerIcon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  chips: { gap: 8, paddingHorizontal: PAD },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    paddingHorizontal: PAD,
  },
  padded: { gap: 12, paddingHorizontal: PAD },
  post: { alignItems: "center", flexDirection: "row", gap: 14 },
  resultsRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingHorizontal: PAD,
  },
});

const termsOf = (search: string) => search.split(/\s+/u).filter(Boolean);

/** Signed out: what an account unlocks, and the way in. */
function LockedBanner() {
  const locale = useLocale();
  const openSignIn = useOpenSignIn();
  const handleSignIn = () => openSignIn();
  return (
    <View style={{ paddingHorizontal: PAD }}>
      <Card style={styles.banner}>
        <View style={styles.bannerHead}>
          <View style={styles.bannerIcon}>
            <Lock color={ink.sun} size={18} strokeWidth={2} />
          </View>
          <Text style={{ flex: 1 }} variant="headline" weight="semibold">
            {m.ts_locked_title({}, { locale })}
          </Text>
        </View>
        <Text tone="soft" variant="callout">
          {m.ts_locked_body({}, { locale })}
        </Text>
        <View style={styles.bannerActions}>
          <Button
            label={m.ts_sign_in({}, { locale })}
            onPress={handleSignIn}
            size="sm"
          />
          <Button
            icon={Plus}
            label={m.ts_post({}, { locale })}
            onPress={handleSignIn}
            size="sm"
            variant="secondary"
          />
        </View>
      </Card>
    </View>
  );
}

/** Signed in: the way to sell something, and how many free listings are left. */
function PostCard() {
  const locale = useLocale();
  const router = useRouter();
  const me = useMe().data;
  const { settings } = useBundle();
  const quota = me?.quota;
  let line: string | null = null;
  if (quota) {
    line =
      quota.used >= quota.free
        ? m.ts_quota_full(
            { fee: formatSats(settings.listing.feeSats, locale) },
            { locale }
          )
        : m.ts_quota({ free: quota.free, used: quota.used }, { locale });
  }
  return (
    <View style={{ paddingHorizontal: PAD }}>
      <Card padding={16} style={styles.post}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="callout" weight="semibold">
            {m.ts_post_title({}, { locale })}
          </Text>
          {line ? (
            <Text tone="muted" variant="caption">
              {line}
            </Text>
          ) : null}
        </View>
        <Button
          icon={Plus}
          label={m.ts_post({}, { locale })}
          onPress={() => router.push("/listing/new")}
          size="sm"
        />
      </Card>
    </View>
  );
}

function GridSkeleton({ width }: { width: number }) {
  return (
    <View style={styles.grid}>
      {["a", "b", "c", "d"].map((key) => (
        <View key={key} style={{ gap: 10, width }}>
          <Skeleton height={width} radius={22} />
          <Skeleton height={14} width="80%" />
          <Skeleton height={14} width="50%" />
        </View>
      ))}
    </View>
  );
}

/**
 * Town Square's listings: All or Latest, a search, categories and the
 * condition, then a grid of cards. Signed out, the cards keep to photo, name
 * and price, and every action leads to the sign-in sheet.
 */
export function Market() {
  const locale = useLocale();
  const router = useRouter();
  const signedIn = useSignedIn();
  const openSignIn = useOpenSignIn();
  const { width: screen } = useWindowDimensions();

  const [segment, setSegment] = useState<Segment>("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ListingCategory | null>(null);
  const [condition, setCondition] = useState<ConditionFilter>("any");
  const deferredSearch = useDeferredValue(search.trim());

  const query: ListingQuery = {
    category: category ?? undefined,
    condition: condition === "any" ? undefined : condition,
    search: deferredSearch || undefined,
  };
  const all = useListings(query);
  const latest = useListings({ ...query, latest: true });
  const shown = segment === "all" ? all : latest;
  const listings: readonly Listing[] | undefined = shown.data;

  const columns = Math.max(
    2,
    Math.floor((screen - PAD * 2 + GAP) / (MIN_CARD + GAP))
  );
  const cardWidth = (screen - PAD * 2 - GAP * (columns - 1)) / columns;
  const terms = termsOf(deferredSearch);
  const filtered =
    category !== null || condition !== "any" || deferredSearch.length > 0;

  const clearFilters = () => {
    setSearch("");
    setCategory(null);
    setCondition("any");
  };
  const handleCategory = (next: ListingCategory | null) =>
    setCategory((current) => (current === next ? null : next));
  const handleOpen = (listing: Listing) => {
    if (signedIn) {
      router.push({ params: { id: listing.id }, pathname: "/listing/[id]" });
    } else {
      openSignIn();
    }
  };

  let results = (
    <View style={styles.grid}>
      {(listings ?? []).map((listing, index) => (
        <Animated.View
          entering={index < STAGGERED ? enterAt(index) : undefined}
          key={listing.id}
        >
          <ListingCard
            full={signedIn}
            listing={listing}
            onPress={() => handleOpen(listing)}
            terms={terms}
            width={cardWidth}
          />
        </Animated.View>
      ))}
    </View>
  );
  if (listings === undefined && shown.isError) {
    results = (
      <View style={{ paddingHorizontal: PAD }}>
        <EmptyState
          action={{
            label: m.common_retry({}, { locale }),
            onPress: () => shown.refetch(),
          }}
          body={m.common_error_body({}, { locale })}
          icon={CircleAlert}
          title={m.common_error_title({}, { locale })}
        />
      </View>
    );
  } else if (listings === undefined) {
    results = <GridSkeleton width={cardWidth} />;
  } else if (listings.length === 0) {
    results = (
      <View style={{ paddingHorizontal: PAD }}>
        {filtered ? (
          <EmptyState
            action={{
              label: m.ts_clear_filters({}, { locale }),
              onPress: clearFilters,
            }}
            body={m.ts_no_match_body({}, { locale })}
            icon={SearchX}
            title={m.ts_no_match_title({}, { locale })}
          />
        ) : (
          <EmptyState
            action={{
              label: m.ts_post({}, { locale }),
              onPress: () =>
                signedIn ? router.push("/listing/new") : openSignIn(),
            }}
            body={m.ts_empty_body({}, { locale })}
            icon={ShoppingBag}
            title={m.ts_empty_title({}, { locale })}
          />
        )}
      </View>
    );
  }

  return (
    <>
      <Animated.View entering={enterAt(0)}>
        {signedIn ? <PostCard /> : <LockedBanner />}
      </Animated.View>

      <Animated.View entering={enterAt(1)} style={styles.padded}>
        <SegmentedControl
          onChange={setSegment}
          segments={[
            {
              key: "all",
              label: m.ts_all({ count: all.data?.length ?? 0 }, { locale }),
            },
            {
              key: "latest",
              label: m.ts_latest(
                { count: latest.data?.length ?? 0 },
                { locale }
              ),
            },
          ]}
          value={segment}
        />
        <SearchField
          clearLabel={m.common_clear_search({}, { locale })}
          onChange={setSearch}
          placeholder={m.ts_search({}, { locale })}
          value={search}
        />
      </Animated.View>

      <Animated.View entering={enterAt(2)} style={{ gap: 16 }}>
        <ScrollView
          contentContainerStyle={styles.chips}
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
        >
          <Chip
            label={m.ts_category_all({}, { locale })}
            onPress={() => setCategory(null)}
            selected={category === null}
          />
          {LISTING_CATEGORIES.map((each) => (
            <Chip
              icon={CATEGORY_ICONS[each]}
              key={each}
              label={categoryLabel(each, locale)}
              onPress={() => handleCategory(each)}
              selected={category === each}
            />
          ))}
        </ScrollView>
        <View style={styles.resultsRow}>
          <Text tabular tone="muted" variant="caps">
            {m.ts_showing({ count: listings?.length ?? 0 }, { locale })}
          </Text>
          <View style={{ width: 210 }}>
            <SegmentedControl
              onChange={setCondition}
              segments={[
                { key: "any", label: m.ts_condition_any({}, { locale }) },
                { key: "used", label: m.ts_condition_used({}, { locale }) },
                { key: "new", label: m.ts_condition_new({}, { locale }) },
              ]}
              value={condition}
            />
          </View>
        </View>
      </Animated.View>

      {results}
    </>
  );
}
