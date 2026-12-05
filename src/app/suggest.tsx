import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { OutfitLearning } from '@/components/outfit/outfit-learning';
import { OutfitPieces } from '@/components/outfit/outfit-pieces';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getCategoryLabel } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useClothingItems } from '@/hooks/use-wardrobe';
import { suggestOutfits } from '@/lib/harmony/outfit';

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
        <OutfitPieces items={current.items} />
        <OutfitLearning items={current.items} />
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.three), borderColor: theme.border },
        ]}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          {index + 1} / {outfits.length}
        </ThemedText>
        <View style={styles.actions}>
          <Link
            href={{
              pathname: '/outfit-builder',
              params: { itemIds: current.items.map((item) => item.id).join(',') },
            }}
            asChild>
            <Button label="Kaydet" variant="secondary" style={styles.action} />
          </Link>
          <Button label="Başka öner" onPress={handleNext} style={styles.action} />
        </View>
      </View>
    </ThemedView>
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
    padding: Spacing.three,
    gap: Spacing.three,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  action: {
    flex: 1,
  },
  footer: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
