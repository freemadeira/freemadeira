import { useLocalSearchParams, useRouter } from "expo-router";
import Lock from "lucide-react-native/icons/lock";
import MessagesSquare from "lucide-react-native/icons/messages-square";
import { FlatList, StyleSheet, View } from "react-native";
import type { ListRenderItem } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Avatar } from "@/components/avatar";
import { EmptyState } from "@/components/empty-state";
import { StackScreen } from "@/components/screen";
import { Skeleton } from "@/components/skeleton";
import { Text } from "@/components/text";
import {
  useConversations,
  useListing,
  useMarkRead,
  useMessages,
} from "@/data/queries";
import type { Profile } from "@/data/types";
import { Bubble, DayLabel } from "@/features/messages/bubble";
import { Composer } from "@/features/messages/composer";
import { ListingContext } from "@/features/messages/listing-context";
import {
  mergeThread,
  newestFirst,
  threadItems,
} from "@/features/messages/thread";
import type { ThreadEntry, ThreadItem } from "@/features/messages/thread";
import { LOCAL, useOutbox } from "@/features/messages/use-outbox";
import { useOpenSignIn } from "@/features/town-square/use-open-sign-in";
import { useLocale } from "@/hooks/use-locale";
import { dayKey } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { useSignedIn } from "@/stores/session";
import { durations } from "@/theme/motion";
import { ink, PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  empty: {
    alignItems: "center",
    flex: 1,
    gap: 10,
    justifyContent: "center",
    paddingHorizontal: PAD * 2,
  },
  list: { paddingBottom: 12, paddingHorizontal: PAD },
  note: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    paddingTop: 10,
  },
  skeletons: { flex: 1, gap: 10, justifyContent: "flex-end", padding: PAD },
});

/** The day a message falls on, in Madeira. */
const dayOf = (iso: string) => dayKey(new Date(iso));

const keyOf = (item: ThreadItem) => item.key;

const renderItem: ListRenderItem<ThreadItem> = ({ item }) =>
  item.kind === "day" ? (
    <DayLabel at={item.at} />
  ) : (
    <Bubble
      entry={item.entry}
      first={item.first}
      fresh={item.key.startsWith(LOCAL)}
      last={item.last}
    />
  );

function PrivateNote() {
  const locale = useLocale();
  return (
    <View style={styles.note}>
      <Lock color={ink.faint} size={12} strokeWidth={2} />
      <Text tone="faint" variant="caption">
        {m.msg_private({}, { locale })}
      </Text>
    </View>
  );
}

interface ThreadProps {
  entries: readonly ThreadEntry[];
  loading: boolean;
  peer?: Profile;
}

/** The bubbles, newest at the bottom; a hello when there are none yet. */
function Thread({ entries, loading, peer }: ThreadProps) {
  const locale = useLocale();
  if (loading) {
    return (
      <View style={styles.skeletons}>
        <Skeleton height={40} radius={20} width="60%" />
        <Skeleton
          height={40}
          radius={20}
          style={{ alignSelf: "flex-end" }}
          width="45%"
        />
        <Skeleton height={40} radius={20} width="70%" />
      </View>
    );
  }
  if (entries.length === 0) {
    return (
      <Animated.View
        entering={FadeIn.duration(durations.slow)}
        style={styles.empty}
      >
        {peer ? <Avatar profile={peer} size={64} /> : null}
        <Text
          style={{ textAlign: "center" }}
          variant="headline"
          weight="semibold"
        >
          {m.msg_chat_empty({ name: peer?.name ?? "" }, { locale })}
        </Text>
        <Text style={{ textAlign: "center" }} tone="muted" variant="callout">
          {m.msg_chat_empty_body({}, { locale })}
        </Text>
        <PrivateNote />
      </Animated.View>
    );
  }
  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={newestFirst(threadItems(entries, dayOf))}
      inverted
      keyExtractor={keyOf}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={PrivateNote}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
    />
  );
}

function SignedOutChat() {
  const locale = useLocale();
  const openSignIn = useOpenSignIn();
  return (
    <StackScreen title={m.messages_title({}, { locale })}>
      <View style={{ paddingHorizontal: PAD }}>
        <EmptyState
          action={{
            label: m.ts_sign_in({}, { locale }),
            onPress: () => openSignIn(m.msg_sign_in_reason({}, { locale })),
          }}
          body={m.msg_signed_out_body({}, { locale })}
          icon={MessagesSquare}
          title={m.msg_signed_out_title({}, { locale })}
        />
      </View>
    </StackScreen>
  );
}

/**
 * A chat with one person: what it's about on top, the bubbles, and the
 * message box pinned at the bottom. A seller met through a listing, with no
 * conversation yet, starts with an empty chat.
 */
function Chat({ id, listingId }: { id: string; listingId?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const conversation = useConversations().data?.find((each) => each.id === id);
  const listing =
    useListing(listingId ?? conversation?.listing?.id ?? "").data ?? undefined;
  const peer =
    conversation?.peer ??
    (listing?.seller.id === id ? listing.seller : undefined);
  const messages = useMessages(id);
  const { outbox, send } = useOutbox(id);
  useMarkRead(id);

  const about = listing
    ? {
        id: listing.id,
        photo: listing.photos[0],
        priceSats: listing.priceSats,
        title: listing.title,
      }
    : conversation?.listing;

  return (
    <StackScreen
      actions={peer ? <Avatar profile={peer} size={36} /> : null}
      scroll={false}
      title={peer?.name ?? m.messages_title({}, { locale })}
    >
      {about ? (
        <ListingContext
          listing={about}
          onPress={() =>
            router.push({ params: { id: about.id }, pathname: "/listing/[id]" })
          }
        />
      ) : null}
      <View style={{ flex: 1 }}>
        <Thread
          entries={mergeThread(messages.data ?? [], outbox)}
          loading={messages.data === undefined && messages.isPending}
          peer={peer}
        />
      </View>
      <Composer onSend={send} />
    </StackScreen>
  );
}

/** `/messages/<person>`, with `?listing=<id>` when it starts from a listing. */
export default function ChatScreen() {
  const { id, listing } = useLocalSearchParams<{
    id: string;
    listing?: string;
  }>();
  const signedIn = useSignedIn();
  return signedIn ? <Chat id={id} listingId={listing} /> : <SignedOutChat />;
}
