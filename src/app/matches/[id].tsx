import { Link, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, SectionList, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { HarmonyBadge, InsightBadge } from '@/components/harmony/learning-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ClothingThumb } from '@/components/wardrobe/clothing-thumb';
import { getCategoryLabel } from '@/constants/categories';
import { getColor } from '@/constants/colors';
import { Spacing } from '@/constants/theme';
import { useClothingItem, useClothingItems } from '@/hooks/use-wardrobe';
import { getStyleInsights } from '@/lib/harmony/insights';
import { findMatches } from '@/lib/harmony/outfit';
import type { ItemMatch } from '@/lib/harmony/types';
import { itemsKey } from '@/lib/harmony/variant';
import type { ClothingItem } from '@/types/wardrobe';

function itemTitle(item: ClothingItem) {
  return item.name ?? getCategoryLabel(item.category);
}

function colorLine(item: ClothingItem) {
  return [item.primaryColor, item.secondaryColor]
    .filter((c) => c !== null)
    .map((c) => getColor(c).label)
    .join(' · ');
}

/** "Bununla ne giyerim?": pieces from other categories that go with one item. */
export default function MatchesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: source, isPending: sourcePending } = useClothingItem(id);
  const { data: wardrobe = [], isPending: wardrobePending } = useClothingItems();

  if (sourcePending || wardrobePending) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (!source) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="small" themeColor="textSecondary">
          Bu kıyafet bulunamadı.
        </ThemedText>
      </ThemedView>
    );
  }

  const sections = findMatches(source, wardrobe).map((group) => ({
    title: getCategoryLabel(group.category),
    data: group.matches,
  }));

  return (
    <ThemedView style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(match) => match.item.id}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.sourceRow}>
              <ClothingThumb item={source} width={64} />
              <View style={styles.flex}>
                <ThemedText type="small" themeColor="textSecondary">
                  Seçtiğin parça
                </ThemedText>
                <ThemedText type="default" style={styles.bold} numberOfLines={1}>
                  {itemTitle(source)}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {colorLine(source)}
                </ThemedText>
              </View>
            </View>
            <Link href={{ pathname: '/outfit-builder', params: { itemIds: source.id } }} asChild>
              <Button label="Bu parçayla kombin oluştur" variant="secondary" />
            </Link>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <ThemedText type="smallBold" style={styles.sectionHeader}>
            {section.title}
          </ThemedText>
        )}
        renderItem={({ item: match }) => <MatchRow source={source} match={match} />}
        ListEmptyComponent={
          <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
            Dolabında başka kategoride parça yok. Üst, alt veya ayakkabı ekledikçe öneriler burada
            görünecek.
          </ThemedText>
        }
      />
    </ThemedView>
  );
}

function MatchRow({ source, match }: { source: ClothingItem; match: ItemMatch }) {
  const risky = match.harmony.level === 'risky';
  const key = itemsKey([source, match.item]);
  const insight = getStyleInsights([source, match.item], key)[0];
  return (
    <View style={styles.row}>
      <Link href={{ pathname: '/item/[id]', params: { id: match.item.id } }} asChild>
        <Pressable
          accessibilityLabel={itemTitle(match.item)}
          style={({ pressed }) => [styles.rowItem, pressed && styles.pressed]}>
          <View style={risky && styles.dimmed}>
            <ClothingThumb item={match.item} width={56} />
          </View>
          <View style={styles.flex}>
            <ThemedText type="smallBold" numberOfLines={1}>
              {itemTitle(match.item)}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
              {colorLine(match.item)}
            </ThemedText>
          </View>
        </Pressable>
      </Link>
      <HarmonyBadge harmony={match.harmony} variantKey={key} />
      {insight ? <InsightBadge insight={insight} variantKey={key} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.three,
    paddingBottom: Spacing.six,
  },
  header: {
    gap: Spacing.three,
    marginBottom: Spacing.two,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontWeight: 700,
  },
  sectionHeader: {
    marginTop: Spacing.four,
    marginBottom: Spacing.two,
  },
  row: {
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
  dimmed: {
    opacity: 0.6,
  },
  empty: {
    marginTop: Spacing.four,
    textAlign: 'center',
  },
});
