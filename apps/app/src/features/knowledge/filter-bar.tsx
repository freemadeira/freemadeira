import type { Locale } from "@freemadeira/i18n";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { Chip } from "@/components/chip";
import { SearchField } from "@/components/field";
import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import type {
  ContentLanguage,
  ResourceLevel,
  ResourceType,
} from "@/data/types";
import type { KnowledgeFilters } from "@/features/knowledge/filters";
import {
  languageTag,
  levelLabel,
  resultCount,
} from "@/features/knowledge/labels";
import { m } from "@/paraglide/messages.js";
import { ink, PAD } from "@/theme/tokens";

const TYPES: readonly ResourceType[] = ["course", "presentation"];
const LEVELS: readonly ResourceLevel[] = ["beginner", "intermediate"];
const LANGUAGES: readonly ContentLanguage[] = ["en", "pt"];

const styles = StyleSheet.create({
  bar: { gap: 12 },
  chips: { alignItems: "center", gap: 8, paddingHorizontal: PAD },
  count: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: PAD,
  },
  divider: {
    backgroundColor: ink.line,
    height: 18,
    marginHorizontal: 4,
    width: StyleSheet.hairlineWidth,
  },
  search: { marginHorizontal: PAD },
});

const typeChip = (type: ResourceType, locale: Locale) =>
  type === "course"
    ? m.kn_type_course({}, { locale })
    : m.kn_type_presentation({}, { locale });

interface FilterBarProps {
  /** How many talks and resources match, shown once something is filtered. */
  count: number;
  filters: KnowledgeFilters;
  locale: Locale;
  onChange: (patch: Partial<KnowledgeFilters>) => void;
  onClear: () => void;
}

/**
 * Search, then one row of chips: type, level, language. Tapping a chosen
 * chip again lets go of it.
 */
export function FilterBar({
  count,
  filters,
  locale,
  onChange,
  onClear,
}: FilterBarProps) {
  const narrowed =
    filters.search.trim().length > 0 ||
    filters.type !== null ||
    filters.level !== null;
  return (
    <View style={styles.bar}>
      <SearchField
        clearLabel={m.common_clear_search({}, { locale })}
        onChange={(search) => onChange({ search })}
        placeholder={m.kn_search_placeholder({}, { locale })}
        style={styles.search}
        value={filters.search}
      />
      <ScrollView
        contentContainerStyle={styles.chips}
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
      >
        {TYPES.map((type) => (
          <Chip
            key={type}
            label={typeChip(type, locale)}
            onPress={() =>
              onChange({ type: filters.type === type ? null : type })
            }
            selected={filters.type === type}
          />
        ))}
        <View style={styles.divider} />
        {LEVELS.map((level) => (
          <Chip
            key={level}
            label={levelLabel(level, locale)}
            onPress={() =>
              onChange({ level: filters.level === level ? null : level })
            }
            selected={filters.level === level}
          />
        ))}
        <View style={styles.divider} />
        {LANGUAGES.map((language) => (
          <Chip
            key={language}
            label={languageTag(language, locale)}
            onPress={() =>
              onChange({
                language: filters.language === language ? null : language,
              })
            }
            selected={filters.language === language}
          />
        ))}
      </ScrollView>
      {narrowed ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(140)}
          style={styles.count}
        >
          <Text
            accessibilityLiveRegion="polite"
            tabular
            tone="muted"
            variant="caption"
          >
            {resultCount(count, locale)}
          </Text>
          <PressableScale haptic="selection" hitSlop={10} onPress={onClear}>
            <Text variant="caps">{m.kn_clear_filters({}, { locale })}</Text>
          </PressableScale>
        </Animated.View>
      ) : null}
    </View>
  );
}
