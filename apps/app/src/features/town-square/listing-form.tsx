import type { Locale } from "@freemadeira/i18n";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated from "react-native-reanimated";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { Field } from "@/components/field";
import { StackScreen } from "@/components/screen";
import { Section } from "@/components/section";
import { SegmentedControl } from "@/components/segmented-control";
import { Text } from "@/components/text";
import { useBundle, useMe, usePublishListing } from "@/data/queries";
import type {
  ListingCategory,
  ListingCondition,
  ListingDraft,
  MeetingPlace,
} from "@/data/types";
import {
  MeetingPicker,
  PriceField,
  Quota,
  usePriceInput,
} from "@/features/town-square/form-fields";
import {
  CATEGORY_ICONS,
  LISTING_CATEGORIES,
  categoryLabel,
} from "@/features/town-square/labels";
import { usePendingDraft } from "@/features/town-square/pending-draft";
import { PhotoGrid } from "@/features/town-square/photo-grid";
import type { PickedPhoto } from "@/features/town-square/photo-grid";
import { pickPhoto } from "@/features/town-square/pick-photo";
import { useLocale } from "@/hooks/use-locale";
import { formatSats } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { enterAt } from "@/theme/enter";
import { PAD } from "@/theme/tokens";

/** The form doesn't grow wider than this, on tablets and the web. */
const MAX_WIDTH = 640;

const styles = StyleSheet.create({
  padded: { paddingHorizontal: PAD },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});

interface Filled {
  category: ListingCategory | null;
  photos: number;
  sats: number;
  title: string;
}

/** What the form still needs before it can be published, if anything. */
const firstProblem = (form: Filled, locale: Locale) => {
  if (form.photos === 0) {
    return m.ts_missing_photo({}, { locale });
  }
  if (form.title.trim().length === 0) {
    return m.ts_missing_name({}, { locale });
  }
  if (form.category === null) {
    return m.ts_missing_category({}, { locale });
  }
  if (form.sats <= 0) {
    return m.ts_missing_price({}, { locale });
  }
  return null;
};

const publishLabel = (editing: boolean, fee: number | null, locale: Locale) => {
  if (editing) {
    return m.ts_save({}, { locale });
  }
  if (fee !== null) {
    return m.ts_publish_fee({ fee: formatSats(fee, locale) }, { locale });
  }
  return m.ts_publish({}, { locale });
};

interface ListingFormProps {
  /** The listing as it is, when editing. */
  initial?: ListingDraft;
  /** Set when editing: saving keeps its id. */
  listingId?: string;
}

/**
 * Posting or editing a listing: photos first, then the name, category,
 * description, condition, price (sats, or typed in euros) and where to meet.
 * Past the free listings, publishing goes through the fee sheet.
 */
export function ListingForm({ initial, listingId }: ListingFormProps) {
  const locale = useLocale();
  const router = useRouter();
  const { settings } = useBundle();
  const me = useMe().data;
  const publish = usePublishListing();
  const { width: screen } = useWindowDimensions();
  const formWidth = Math.min(screen, MAX_WIDTH) - PAD * 2;
  const editing = listingId !== undefined;
  const maxPhotos = settings.listing.photosMax;

  const [photos, setPhotos] = useState<PickedPhoto[]>(() =>
    (initial?.photos ?? []).map((photo, index) => ({
      id: `initial-${index}`,
      photo,
    }))
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [category, setCategory] = useState<ListingCategory | null>(
    initial?.category ?? null
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [condition, setCondition] = useState<ListingCondition>(
    initial?.condition ?? "used"
  );
  const [meeting, setMeeting] = useState<readonly MeetingPlace[]>(
    initial?.meetingPlaces ?? []
  );
  const price = usePriceInput(initial?.priceSats);
  const picked = useRef(0);

  const fee =
    !editing && me !== undefined && me.quota.used >= me.quota.free
      ? settings.listing.feeSats
      : null;

  const handleAddPhoto = async () => {
    try {
      const photo = await pickPhoto();
      if (photo === "denied") {
        showToast(m.ts_photo_denied({}, { locale }), "error");
      } else if (photo !== null) {
        picked.current += 1;
        const id = `picked-${picked.current}`;
        setPhotos((current) => [...current, { id, photo }].slice(0, maxPhotos));
      }
    } catch {
      showToast(m.ts_photo_error({}, { locale }), "error");
    }
  };
  const handleRemovePhoto = (id: string) =>
    setPhotos((current) => current.filter((each) => each.id !== id));

  const handleFailed = () =>
    showToast(m.ts_publish_failed({}, { locale }), "error");
  const handleSaved = () => {
    showToast(m.ts_saved({}, { locale }), "success");
    router.back();
  };
  const handlePublished = () => {
    showToast(
      m.ts_published({ days: settings.listing.activeDays }, { locale }),
      "success"
    );
    router.replace("/my-listings");
  };

  const handlePublish = () => {
    const problem = firstProblem(
      { category, photos: photos.length, sats: price.sats, title },
      locale
    );
    if (problem !== null || category === null) {
      showToast(problem ?? "", "error");
      return;
    }
    const draft: ListingDraft = {
      category,
      condition,
      description: description.trim(),
      meetingPlaces: meeting,
      photos: photos.map((each) => each.photo),
      priceSats: price.sats,
      title: title.trim(),
    };
    if (editing) {
      publish.mutate(
        { draft, id: listingId },
        { onError: handleFailed, onSuccess: handleSaved }
      );
    } else if (fee === null) {
      publish.mutate(
        { draft },
        { onError: handleFailed, onSuccess: handlePublished }
      );
    } else {
      usePendingDraft.getState().set(draft);
      router.push("/listing-fee");
    }
  };

  return (
    <StackScreen
      eyebrow={m.tab_town_square({}, { locale })}
      footer={
        <Button
          arrow
          label={publishLabel(editing, fee, locale)}
          loading={publish.isPending}
          onPress={handlePublish}
        />
      }
      title={
        editing ? m.ts_edit({}, { locale }) : m.ts_new_title({}, { locale })
      }
    >
      {!editing && me ? (
        <Animated.View entering={enterAt(0)} style={styles.padded}>
          <Quota fee={settings.listing.feeSats} quota={me.quota} />
        </Animated.View>
      ) : null}

      <Animated.View entering={enterAt(1)}>
        <Section label={m.ts_form_photos({}, { locale })}>
          <PhotoGrid
            max={maxPhotos}
            onAdd={handleAddPhoto}
            onRemove={handleRemovePhoto}
            photos={photos}
            width={formWidth}
          />
          <Text tone="faint" variant="caption">
            {m.ts_form_photos_hint({ max: maxPhotos }, { locale })}
          </Text>
        </Section>
      </Animated.View>

      <Animated.View entering={enterAt(2)} style={styles.padded}>
        <Field
          autoCapitalize="sentences"
          label={m.ts_form_name({}, { locale })}
          maxLength={70}
          onChangeText={setTitle}
          placeholder={m.ts_form_name_placeholder({}, { locale })}
          returnKeyType="next"
          value={title}
        />
      </Animated.View>

      <Animated.View entering={enterAt(3)}>
        <Section label={m.ts_form_category({}, { locale })}>
          <View style={styles.wrap}>
            {LISTING_CATEGORIES.map((each) => (
              <Chip
                icon={CATEGORY_ICONS[each]}
                key={each}
                label={categoryLabel(each, locale)}
                onPress={() => setCategory(each)}
                selected={category === each}
              />
            ))}
          </View>
        </Section>
      </Animated.View>

      <View style={styles.padded}>
        <Field
          autoCapitalize="sentences"
          label={m.ts_description({}, { locale })}
          maxLength={600}
          multiline
          onChangeText={setDescription}
          placeholder={m.ts_form_description_placeholder({}, { locale })}
          value={description}
        />
      </View>

      <Section label={m.ts_form_condition({}, { locale })}>
        <SegmentedControl
          onChange={setCondition}
          segments={[
            { key: "used", label: m.ts_condition_used({}, { locale }) },
            { key: "new", label: m.ts_condition_new({}, { locale }) },
          ]}
          value={condition}
        />
      </Section>

      <View style={styles.padded}>
        <PriceField price={price} />
      </View>

      <Section label={m.ts_meeting_places({}, { locale })}>
        <MeetingPicker
          onChange={setMeeting}
          value={meeting}
          width={formWidth}
        />
      </Section>
    </StackScreen>
  );
}
