import { useRouter } from "expo-router";
import BookOpen from "lucide-react-native/icons/book-open";
import Puzzle from "lucide-react-native/icons/puzzle";
import SearchX from "lucide-react-native/icons/search-x";
import { useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated from "react-native-reanimated";

import { EmptyState } from "@/components/empty-state";
import { TabScreen } from "@/components/screen";
import { Card, Section, SectionHeader } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useBundle } from "@/data/queries";
import { AnnouncementCard } from "@/features/knowledge/announcement-card";
import { Carousel } from "@/features/knowledge/carousel";
import { FilterBar } from "@/features/knowledge/filter-bar";
import {
  defaultLanguage,
  filterResources,
  filterTalks,
  NO_FILTERS,
  searchTerms,
} from "@/features/knowledge/filters";
import type { KnowledgeFilters } from "@/features/knowledge/filters";
import { HomegrownCard } from "@/features/knowledge/homegrown-card";
import { ResourceTile } from "@/features/knowledge/resource-tile";
import { TALK_WIDTH, TalkCard } from "@/features/knowledge/talk-card";
import { useLocale } from "@/hooks/use-locale";
import { useOpenLink } from "@/lib/open-link";
import { sorted } from "@/lib/sorted";
import { m } from "@/paraglide/messages.js";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

/** Phones get the library as a carousel; from this width, a grid. */
const GRID_FROM = 700;
const TILE_WIDTH = 232;
const GAP = 12;

const styles = StyleSheet.create({
  block: { gap: 14 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    paddingHorizontal: PAD,
  },
  padded: { paddingHorizontal: PAD },
  quiz: { alignItems: "center", flexDirection: "row", gap: 14 },
  quizIcon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  quizText: { flex: 1, gap: 2 },
});

/**
 * Knowledge: pinned announcements, then the meetup archive and the library
 * under one filter bar, quizzes to come, and allied projects from Madeira.
 */
export default function KnowledgeTab() {
  const router = useRouter();
  const locale = useLocale();
  const openLink = useOpenLink();
  const { width } = useWindowDimensions();
  const { announcements, homegrown, resources, talks } = useBundle();

  // What the person chose; the language starts on the app's, if there's content in it.
  const [chosen, setChosen] = useState<Partial<KnowledgeFilters>>({});
  const filters: KnowledgeFilters = {
    ...NO_FILTERS,
    language: defaultLanguage(locale, [...talks, ...resources]),
    ...chosen,
  };
  const terms = searchTerms(filters.search);
  const shownTalks = sorted(filterTalks(talks, filters), (left, right) =>
    right.date.localeCompare(left.date)
  );
  const shownResources = filterResources(resources, filters);
  const total = shownTalks.length + shownResources.length;
  const nothingYet = talks.length + resources.length === 0;

  const handleChange = (patch: Partial<KnowledgeFilters>) =>
    setChosen((previous) => ({ ...previous, ...patch }));
  const handleClear = () => setChosen({ language: null });

  const wide = width >= GRID_FROM;
  const columns = width >= 1000 ? 4 : 3;
  const gridTile = (width - PAD * 2 - GAP * (columns - 1)) / columns;
  const announcementWidth =
    announcements.length > 1 ? width - PAD * 2 - 32 : width - PAD * 2;

  const results =
    total === 0 ? (
      <Animated.View entering={enterAt(0)} style={styles.padded}>
        {nothingYet ? (
          <EmptyState
            body={m.kn_none_body({}, { locale })}
            icon={BookOpen}
            title={m.kn_none_title({}, { locale })}
          />
        ) : (
          <EmptyState
            action={{
              label: m.kn_clear_filters({}, { locale }),
              onPress: handleClear,
            }}
            body={m.kn_empty_body({}, { locale })}
            icon={SearchX}
            title={m.kn_empty_title({}, { locale })}
          />
        )}
      </Animated.View>
    ) : (
      <>
        {shownTalks.length > 0 ? (
          <Animated.View entering={enterAt(2)} style={styles.block}>
            <SectionHeader label={m.kn_archive_title({}, { locale })} padded />
            <Carousel itemWidth={TALK_WIDTH}>
              {shownTalks.map((talk) => (
                <TalkCard
                  key={talk.id}
                  locale={locale}
                  onPress={() => router.push(`/talk/${talk.id}`)}
                  talk={talk}
                  terms={terms}
                />
              ))}
            </Carousel>
          </Animated.View>
        ) : null}
        {shownResources.length > 0 ? (
          <Animated.View entering={enterAt(3)} style={styles.block}>
            <SectionHeader label={m.kn_library_title({}, { locale })} padded />
            {wide ? (
              <View style={styles.grid}>
                {shownResources.map((resource) => (
                  <ResourceTile
                    key={resource.id}
                    locale={locale}
                    onPress={() => router.push(`/resource/${resource.id}`)}
                    resource={resource}
                    terms={terms}
                    width={gridTile}
                  />
                ))}
              </View>
            ) : (
              <Carousel itemWidth={TILE_WIDTH}>
                {shownResources.map((resource) => (
                  <ResourceTile
                    key={resource.id}
                    locale={locale}
                    onPress={() => router.push(`/resource/${resource.id}`)}
                    resource={resource}
                    terms={terms}
                    width={TILE_WIDTH}
                  />
                ))}
              </Carousel>
            )}
          </Animated.View>
        ) : null}
      </>
    );

  return (
    <TabScreen backdrop="knowledge" title={m.knowledge_title({}, { locale })}>
      {announcements.length > 0 ? (
        <Animated.View entering={enterAt(0)}>
          <Carousel itemWidth={announcementWidth}>
            {announcements.slice(0, 3).map((announcement, index) => (
              <AnnouncementCard
                announcement={announcement}
                first={index === 0}
                key={announcement.id}
                onLink={openLink}
                width={announcementWidth}
              />
            ))}
          </Carousel>
        </Animated.View>
      ) : null}

      {nothingYet ? null : (
        <Animated.View entering={enterAt(1)}>
          <FilterBar
            count={total}
            filters={filters}
            locale={locale}
            onChange={handleChange}
            onClear={handleClear}
          />
        </Animated.View>
      )}

      {results}

      <Animated.View entering={enterAt(4)} style={styles.padded}>
        <Card style={styles.quiz}>
          <View style={styles.quizIcon}>
            <Puzzle color={ink.sun} size={20} strokeWidth={1.9} />
          </View>
          <View style={styles.quizText}>
            <Text variant="headline" weight="semibold">
              {m.kn_quizzes_title({}, { locale })}
            </Text>
            <Text tone="muted" variant="caption">
              {m.kn_quizzes_body({}, { locale })}
            </Text>
          </View>
          <Tag label={m.common_coming_soon({}, { locale })} tone="sun" />
        </Card>
      </Animated.View>

      {homegrown.length > 0 ? (
        <Animated.View entering={enterAt(5)}>
          <Section label={m.kn_homegrown_title({}, { locale })}>
            <Text tone="muted" variant="callout">
              {m.kn_homegrown_body({}, { locale })}
            </Text>
            {homegrown.map((project) => (
              <HomegrownCard key={project.id} project={project} />
            ))}
          </Section>
        </Animated.View>
      ) : null}
    </TabScreen>
  );
}
