import { useRouter } from "expo-router";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import MessagesSquare from "lucide-react-native/icons/messages-square";
import { View } from "react-native";
import Animated from "react-native-reanimated";

import { EmptyState } from "@/components/empty-state";
import { StackScreen } from "@/components/screen";
import { Skeleton } from "@/components/skeleton";
import { useConversations } from "@/data/queries";
import { ConversationRow } from "@/features/messages/conversation-row";
import { useOpenSignIn } from "@/features/town-square/use-open-sign-in";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { useSignedIn } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { PAD } from "@/theme/tokens";

/** Conversations with sellers and buyers, the latest first. */
export default function MessagesScreen() {
  const locale = useLocale();
  const router = useRouter();
  const signedIn = useSignedIn();
  const openSignIn = useOpenSignIn();
  const conversations = useConversations();

  let body = (
    <>
      {(conversations.data ?? []).map((conversation, index) => (
        <Animated.View
          entering={index < 6 ? enterAt(index) : undefined}
          key={conversation.id}
        >
          <ConversationRow
            conversation={conversation}
            onPress={() =>
              router.push({
                params: { id: conversation.id },
                pathname: "/messages/[id]",
              })
            }
          />
        </Animated.View>
      ))}
    </>
  );
  if (!signedIn) {
    body = (
      <EmptyState
        action={{
          label: m.ts_sign_in({}, { locale }),
          onPress: () => openSignIn(m.msg_sign_in_reason({}, { locale })),
        }}
        body={m.msg_signed_out_body({}, { locale })}
        icon={MessagesSquare}
        title={m.msg_signed_out_title({}, { locale })}
      />
    );
  } else if (conversations.data === undefined && conversations.isError) {
    body = (
      <EmptyState
        action={{
          label: m.common_retry({}, { locale }),
          onPress: () => conversations.refetch(),
        }}
        body={m.common_error_body({}, { locale })}
        icon={CircleAlert}
        title={m.common_error_title({}, { locale })}
      />
    );
  } else if (conversations.data === undefined) {
    body = (
      <>
        {["a", "b", "c"].map((key) => (
          <Skeleton height={92} key={key} radius={26} />
        ))}
      </>
    );
  } else if (conversations.data.length === 0) {
    body = (
      <EmptyState
        action={{
          label: m.msg_open_town_square({}, { locale }),
          onPress: () => router.navigate("/town-square"),
        }}
        body={m.msg_empty_body({}, { locale })}
        icon={MessagesSquare}
        title={m.msg_empty_title({}, { locale })}
      />
    );
  }

  return (
    <StackScreen title={m.messages_title({}, { locale })}>
      <View style={{ gap: 10, paddingHorizontal: PAD }}>{body}</View>
    </StackScreen>
  );
}
