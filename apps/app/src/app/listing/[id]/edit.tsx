import { useLocalSearchParams } from "expo-router";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import { View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { StackScreen } from "@/components/screen";
import { Skeleton } from "@/components/skeleton";
import { useListing } from "@/data/queries";
import { ListingForm } from "@/features/town-square/listing-form";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { PAD } from "@/theme/tokens";

/** Editing a listing: the posting form, filled in. Saving sends it for approval again. */
export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const locale = useLocale();
  const { data: listing, isPending, refetch } = useListing(id);

  if (listing) {
    return (
      <ListingForm
        initial={{
          category: listing.category,
          condition: listing.condition,
          description: listing.description,
          meetingPlaces: listing.meetingPlaces,
          photos: listing.photos,
          priceSats: listing.priceSats,
          title: listing.title,
        }}
        listingId={listing.id}
      />
    );
  }

  return (
    <StackScreen title={m.ts_edit({}, { locale })}>
      <View style={{ gap: 14, paddingHorizontal: PAD }}>
        {isPending ? (
          <>
            <Skeleton height={110} radius={18} width={110} />
            <Skeleton height={52} radius={16} />
            <Skeleton height={120} radius={16} />
          </>
        ) : (
          <EmptyState
            action={{
              label: m.common_retry({}, { locale }),
              onPress: () => refetch(),
            }}
            body={m.ts_not_found_body({}, { locale })}
            icon={CircleAlert}
            title={m.ts_not_found_title({}, { locale })}
          />
        )}
      </View>
    </StackScreen>
  );
}
