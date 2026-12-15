import { useLocalSearchParams, useRouter } from "expo-router";
import CalendarCheck from "lucide-react-native/icons/calendar-check";
import CalendarClock from "lucide-react-native/icons/calendar-clock";
import CalendarPlus from "lucide-react-native/icons/calendar-plus";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import MessageCircle from "lucide-react-native/icons/message-circle";
import PackageOpen from "lucide-react-native/icons/package-open";
import Pencil from "lucide-react-native/icons/pencil";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated from "react-native-reanimated";

import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { IconButton } from "@/components/icon-button";
import { ListGroup, ListRow } from "@/components/list-row";
import { StackScreen } from "@/components/screen";
import { Card, Section } from "@/components/section";
import { Skeleton } from "@/components/skeleton";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useListing } from "@/data/queries";
import type { Listing } from "@/data/types";
import { Gallery } from "@/features/town-square/gallery";
import { conditionLabel, statusTag } from "@/features/town-square/labels";
import { MeetingMap } from "@/features/town-square/meeting-map";
import { Price } from "@/features/town-square/price";
import { ReportPanel } from "@/features/town-square/report-panel";
import { useOpenSignIn } from "@/features/town-square/use-open-sign-in";
import { useLocale } from "@/hooks/use-locale";
import { middleEllipsis, shortDate } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { useSignedIn } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { PAD } from "@/theme/tokens";

/** The widest a listing's photos grow, on tablets and the web. */
const MAX_GALLERY = 560;
const CARD_PAD = 18;

const styles = StyleSheet.create({
  padded: { paddingHorizontal: PAD },
  seller: { alignItems: "center", flexDirection: "row", gap: 14 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
});

function DateValue({ iso }: { iso?: string }) {
  const locale = useLocale();
  return (
    <Text tabular tone="soft" variant="callout">
      {iso ? shortDate(iso, locale) : "—"}
    </Text>
  );
}

function ListingBody({ listing }: { listing: Listing }) {
  const locale = useLocale();
  const router = useRouter();
  const signedIn = useSignedIn();
  const { width: screen } = useWindowDimensions();
  const size = Math.min(screen - PAD * 2, MAX_GALLERY);
  const status = statusTag(listing.status, locale);
  const handleMessage = () =>
    router.push({
      params: { id: listing.seller.id, listing: listing.id },
      pathname: "/messages/[id]",
    });

  return (
    <>
      <Animated.View entering={enterAt(0)} style={[styles.padded, { gap: 16 }]}>
        <Gallery
          category={listing.category}
          photos={listing.photos}
          size={size}
        />
        <Price sats={listing.priceSats} size="hero" />
        <View style={styles.tags}>
          {listing.mine ? (
            <Tag label={status.label} tone={status.tone} />
          ) : null}
          <Tag label={conditionLabel(listing.condition, locale)} />
          <Tag label={listing.categoryLabel} tone="muted" />
        </View>
      </Animated.View>

      <Animated.View entering={enterAt(1)}>
        <Section label={m.ts_description({}, { locale })}>
          <Card>
            <Text tone="soft" variant="body">
              {listing.description}
            </Text>
          </Card>
        </Section>
      </Animated.View>

      {listing.meetingPlaces.length > 0 ? (
        <Animated.View entering={enterAt(2)}>
          <Section label={m.ts_meeting_places({}, { locale })}>
            <Card padding={CARD_PAD}>
              <MeetingMap
                places={listing.meetingPlaces}
                width={
                  Math.min(screen, MAX_GALLERY + PAD * 2) -
                  PAD * 2 -
                  CARD_PAD * 2
                }
              />
            </Card>
          </Section>
        </Animated.View>
      ) : null}

      <Animated.View entering={enterAt(3)}>
        <Section label={m.ts_seller({}, { locale })}>
          <Card padding={14} style={styles.seller}>
            <Avatar profile={listing.seller} size={48} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text numberOfLines={1} variant="body" weight="semibold">
                {listing.seller.name}
              </Text>
              <Text numberOfLines={1} tone="muted" variant="caption">
                {listing.mine
                  ? m.ts_you({}, { locale })
                  : middleEllipsis(listing.seller.npub, 14, 6)}
              </Text>
            </View>
            {!listing.mine && signedIn ? (
              <IconButton
                icon={MessageCircle}
                label={m.ts_message_seller({}, { locale })}
                onPress={handleMessage}
                tone="fill"
              />
            ) : null}
          </Card>
        </Section>
      </Animated.View>

      <Animated.View entering={enterAt(4)}>
        <Section label={m.ts_dates({}, { locale })}>
          <ListGroup>
            <ListRow
              end={<DateValue iso={listing.createdAt} />}
              icon={CalendarPlus}
              label={m.ts_posted({}, { locale })}
            />
            <ListRow
              end={<DateValue iso={listing.activeFrom} />}
              icon={CalendarCheck}
              label={m.ts_active_from({}, { locale })}
            />
            <ListRow
              end={<DateValue iso={listing.activeUntil} />}
              icon={CalendarClock}
              label={m.ts_active_until_label({}, { locale })}
            />
          </ListGroup>
        </Section>
      </Animated.View>

      {!listing.mine && signedIn ? (
        <ReportPanel listingId={listing.id} />
      ) : null}
    </>
  );
}

function ListingFooter({ listing }: { listing: Listing }) {
  const locale = useLocale();
  const router = useRouter();
  const signedIn = useSignedIn();
  const openSignIn = useOpenSignIn();

  if (listing.mine) {
    return (
      <Button
        icon={Pencil}
        label={m.ts_edit({}, { locale })}
        onPress={() =>
          router.push({
            params: { id: listing.id },
            pathname: "/listing/[id]/edit",
          })
        }
      />
    );
  }
  if (!signedIn) {
    const reason = m.msg_sign_in_reason({}, { locale });
    return (
      <Button
        label={m.common_sign_in_to({ action: reason }, { locale })}
        onPress={() => openSignIn(reason)}
      />
    );
  }
  return (
    <Button
      arrow
      label={m.ts_message_seller({}, { locale })}
      onPress={() =>
        router.push({
          params: { id: listing.seller.id, listing: listing.id },
          pathname: "/messages/[id]",
        })
      }
    />
  );
}

function LoadingBody() {
  const { width: screen } = useWindowDimensions();
  const size = Math.min(screen - PAD * 2, MAX_GALLERY);
  return (
    <View style={[styles.padded, { gap: 16 }]}>
      <Skeleton height={size} radius={26} width={size} />
      <Skeleton height={30} width="50%" />
      <Skeleton height={120} radius={26} />
    </View>
  );
}

/** A listing in full: photos, price, description, where to meet and who sells it. */
export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const locale = useLocale();
  const router = useRouter();
  const { data: listing, isError, isPending, refetch } = useListing(id);

  if (listing) {
    return (
      <StackScreen
        eyebrow={listing.categoryLabel}
        footer={<ListingFooter listing={listing} />}
        gap={28}
        title={listing.title}
      >
        <ListingBody listing={listing} />
      </StackScreen>
    );
  }

  let body = <LoadingBody />;
  if (isError) {
    body = (
      <EmptyState
        action={{
          label: m.common_retry({}, { locale }),
          onPress: () => refetch(),
        }}
        body={m.common_error_body({}, { locale })}
        icon={CircleAlert}
        title={m.common_error_title({}, { locale })}
      />
    );
  } else if (!isPending) {
    body = (
      <EmptyState
        action={{
          label: m.msg_open_town_square({}, { locale }),
          onPress: () => router.navigate("/town-square"),
        }}
        body={m.ts_not_found_body({}, { locale })}
        icon={PackageOpen}
        title={m.ts_not_found_title({}, { locale })}
      />
    );
  }
  return (
    <StackScreen title="">
      {isPending ? body : <View style={styles.padded}>{body}</View>}
    </StackScreen>
  );
}
