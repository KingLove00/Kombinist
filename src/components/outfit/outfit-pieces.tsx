import { Link } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ClothingThumb } from '@/components/wardrobe/clothing-thumb';
import { getCategoryLabel } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import type { ClothingItem } from '@/types/wardrobe';

const PADDING = Spacing.three;
const GAP = Spacing.three;

/** Two-column grid of an outfit's pieces; each tile opens the item. */
export function OutfitPieces({ items }: { items: ClothingItem[] }) {
  const { width } = useWindowDimensions();
  const tileWidth = (width - PADDING * 2 - GAP) / 2;

  return (
    <View style={styles.grid}>
      {items.map((item) => (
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
  );
}

const styles = StyleSheet.create({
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
});
