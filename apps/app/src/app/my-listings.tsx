import { useRouter } from "expo-router";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import Hourglass from "lucide-react-native/icons/hourglass";
import Lock from "lucide-react-native/icons/lock";
import PackageOpen from "lucide-react-native/icons/package-open";
import Plus from "lucide-react-native/icons/plus";
import ShoppingBag from "lucide-react-native/icons/shopping-bag";
import { useState } from "react";
import { View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { StackScreen } from "@/components/screen";
import { SegmentedControl } from "@/components/segmented-control";
import { Skeleton } from "@/components/skeleton";
import { useMe, useMyListings } from "@/data/queries";
import type { Listing } from "@/data/types";
import { MyListingRow } from "@/features/town-square/my-listing-row";
import { useOpenSignIn } from "@/features/town-square/use-open-sign-in";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { useSignedIn } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { durations } from "@/theme/motion";
import { PAD } from "@/theme/tokens";

type Group = "active" | "inactive" | "pending";

const groupOf = (listing: Listing): Group => {
  if (listing.status === "active" || listing.status === "pending") {
    return listing.status;
  }
  return "inactive";
};

const layout = LinearTransition.duration(durations.base);

/** The person's own listings by state, with what can be done to each. */
export default function MyListingsScreen() {
  const locale = useLocale();
  const router = useRouter();
  const signedIn = useSignedIn();
  const openSignIn = useOpenSignIn();
  const listings = useMyListings();
  const me = useMe().data;
  const [group, setGroup] = useState<Group>("active");

  const all = listings.data ?? [];
  const count = (each: Group) =>
    all.filter((listing) => groupOf(listing) === each).length;
  const shown = all.filter((listing) => groupOf(listing) === group);

  const empty = {
    active: {
      icon: ShoppingBag,
      title: m.ts_mine_empty_active({}, { locale }),
    },
    inactive: {
      icon: PackageOpen,
      title: m.ts_mine_empty_inactive({}, { locale }),
    },
    pending: {
      icon: Hourglass,
      title: m.ts_mine_empty_pending({}, { locale }),
    },
  }[group];

  let body = (
    <View style={{ gap: 12, paddingHorizontal: PAD }}>
      {shown.map((listing, index) => (
        <Animated.View
          entering={index < 6 ? enterAt(index + 1) : undefined}
          exiting={FadeOut.duration(durations.fast)}
          key={listing.id}
          layout={layout}
        >
          <MyListingRow listing={listing} />
        </Animated.View>
      ))}
    </View>
  );
  if (!signedIn) {
    body = (
      <View style={{ paddingHorizontal: PAD }}>
        <EmptyState
          action={{
            label: m.ts_sign_in({}, { locale }),
            onPress: () => openSignIn(),
          }}
          body={m.ts_mine_signed_out({}, { locale })}
          icon={Lock}
          title={m.ts_mine_title({}, { locale })}
        />
      </View>
    );
  } else if (listings.data === undefined && listings.isError) {
    body = (
      <View style={{ paddingHorizontal: PAD }}>
        <EmptyState
          action={{
            label: m.common_retry({}, { locale }),
            onPress: () => listings.refetch(),
          }}
          body={m.common_error_body({}, { locale })}
          icon={CircleAlert}
          title={m.common_error_title({}, { locale })}
        />
      </View>
    );
  } else if (listings.data === undefined) {
    body = (
      <View style={{ gap: 12, paddingHorizontal: PAD }}>
        <Skeleton height={164} radius={26} />
        <Skeleton height={164} radius={26} />
      </View>
    );
  } else if (shown.length === 0) {
    body = (
      <View style={{ paddingHorizontal: PAD }}>
        <EmptyState
          body={m.ts_mine_empty_body({}, { locale })}
          icon={empty.icon}
          title={empty.title}
        />
      </View>
    );
  }

  return (
    <StackScreen
      eyebrow={
        me
          ? m.ts_mine_total({ count: me.listingsPosted }, { locale })
          : undefined
      }
      footer={
        signedIn ? (
          <Button
            arrow
            icon={Plus}
            label={m.ts_post({}, { locale })}
            onPress={() => router.push("/listing/new")}
          />
        ) : undefined
      }
      gap={20}
      title={m.ts_mine_title({}, { locale })}
    >
      {signedIn ? (
        <Animated.View entering={enterAt(0)} style={{ paddingHorizontal: PAD }}>
          <SegmentedControl
            onChange={setGroup}
            segments={[
              {
                key: "active",
                label: m.ts_mine_active({ count: count("active") }, { locale }),
              },
              {
                key: "pending",
                label: m.ts_mine_pending(
                  { count: count("pending") },
                  { locale }
                ),
              },
              {
                key: "inactive",
                label: m.ts_mine_inactive(
                  { count: count("inactive") },
                  { locale }
                ),
              },
            ]}
            value={group}
          />
        </Animated.View>
      ) : null}
      {body}
    </StackScreen>
  );
}
