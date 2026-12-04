import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { HarmonyBadge, InsightBadge } from '@/components/harmony/learning-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ClothingThumb } from '@/components/wardrobe/clothing-thumb';
import { getCategoryLabel } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useClothingItems } from '@/hooks/use-wardrobe';
import { getStyleInsights } from '@/lib/harmony/insights';
import { suggestOutfits } from '@/lib/harmony/outfit';
import type { Outfit } from '@/lib/harmony/types';
import { itemsKey } from '@/lib/harmony/variant';

const PADDING = Spacing.three;
const GAP = Spacing.three;
/** One color explanation plus at most this many styling tips: enough to learn, not a wall of text. */
const MAX_INSIGHTS = 2;

function newSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}

/** "Bugün ne giysem?": one full outfit at a time, with a "suggest another" button. */
export default function SuggestScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data: wardrobe = [], isPending } = useClothingItems();
  const [seed, setSeed] = useState(newSeed);
  const [index, setIndex] = useState(0);

  if (isPending) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  const suggestions = suggestOutfits(wardrobe, seed);

  if (suggestions.status === 'missing') {
    const names = suggestions.missing.map((c) => getCategoryLabel(c).toLocaleLowerCase('tr-TR'));
    return (
      <ThemedView style={[styles.centered, styles.padded]}>
        <ThemedText type="default" style={styles.missingTitle}>
          Kombin için birkaç parça eksik
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          Öneri yapabilmem için dolabında en az bir üst, bir alt ve bir ayakkabı olmalı. Eksik:{' '}
          {names.join(', ')}.
        </ThemedText>
        <Link href="/add-item" asChild>
          <Button label="Kıyafet ekle" style={styles.missingButton} />
        </Link>
      </ThemedView>
    );
  }

  const { outfits } = suggestions;
  const current = outfits[Math.min(index, outfits.length - 1)];
  const onlyRisky = current.harmony.level === 'risky';

  function handleNext() {
    if (index + 1 < outfits.length) {
      setIndex(index + 1);
    } else {
      // Reached the end: reshuffle for a fresh round.
      setSeed(newSeed());
      setIndex(0);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        {onlyRisky ? (
          <ThemedText type="small" style={{ color: theme.warning }}>
            Dolabındaki parçalarla tam uyumlu bir kombin bulamadım. En yakın seçenekleri gösteriyorum;
            nötr renkte bir parça eklemek çok işe yarar.
          </ThemedText>
        ) : null}
        <OutfitCard outfit={current} />
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.three), borderColor: theme.border },
        ]}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          {index + 1} / {outfits.length}
        </ThemedText>
        <Button label="Başka öner" onPress={handleNext} />
      </View>
    </ThemedView>
  );
}

function OutfitCard({ outfit }: { outfit: Outfit }) {
  const { width } = useWindowDimensions();
  const tileWidth = (width - PADDING * 2 - GAP) / 2;
  const key = itemsKey(outfit.items);
  const insights = getStyleInsights(outfit.items, key).slice(0, MAX_INSIGHTS);

  return (
    <View style={styles.card}>
      <View style={styles.grid}>
        {outfit.items.map((item) => (
          <Link key={item.id} href={{ pathname: '/item/[id]', params: { id: item.id } }} asChild>
            <Pressable
              accessibilityLabel={item.name ?? getCategoryLabel(item.category)}
              style={({ pressed }) => [{ width: tileWidth }, styles.tile, pressed && styles.pressed]}>
              <ClothingThumb item={item} width={tileWidth} />
              <ThemedText type="small" themeColor="textSecondary">
                {getCategoryLabel(item.category)}
              </ThemedText>
              <ThemedText type="smallBold" numberOfLines={1}>
                {item.name ?? getCategoryLabel(item.category)}
              </ThemedText>
            </Pressable>
          </Link>
        ))}
      </View>
      <View style={styles.badges}>
        <HarmonyBadge harmony={outfit.harmony} variantKey={key} />
        {insights.map((insight) => (
          <InsightBadge key={insight.id} insight={insight} variantKey={key} />
        ))}
      </View>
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
    gap: Spacing.two,
  },
  padded: {
    paddingHorizontal: Spacing.four,
  },
  center: {
    textAlign: 'center',
  },
  missingTitle: {
    fontWeight: 700,
    textAlign: 'center',
  },
  missingButton: {
    marginTop: Spacing.two,
  },
  content: {
    padding: PADDING,
    gap: Spacing.three,
  },
  card: {
    gap: Spacing.three,
  },
  badges: {
    gap: Spacing.two,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  tile: {
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.8,
  },
  footer: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
