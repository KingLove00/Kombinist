import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { getCategoryLabel } from '@/constants/categories';
import { getColor } from '@/constants/colors';
import { Spacing } from '@/constants/theme';
import { imageStorage } from '@/data';
import { useTheme } from '@/hooks/use-theme';
import type { ClothingItem } from '@/types/wardrobe';

const IMAGE_ASPECT = 4 / 3; // height / width (3:4 portrait, matches the picker crop)

export function ClothingGridItem({ item, width }: { item: ClothingItem; width: number }) {
  const theme = useTheme();
  const colors = [item.primaryColor, item.secondaryColor].filter((c) => c !== null);
  const title = item.name ?? getCategoryLabel(item.category);
  const subtitle = colors.map((id) => getColor(id).label).join(' · ');

  return (
    <Link href={{ pathname: '/item/[id]', params: { id: item.id } }} asChild>
      <Pressable
        accessibilityLabel={`${title}, ${subtitle}`}
        style={({ pressed }) => [{ width }, styles.cell, pressed && styles.pressed]}>
        <View>
          <Image
            source={{ uri: imageStorage.getUri(item.imagePath) }}
            style={[
              styles.image,
              { width, height: width * IMAGE_ASPECT, backgroundColor: theme.backgroundElement },
            ]}
            contentFit="cover"
            transition={150}
            recyclingKey={item.id}
          />
          <View style={styles.dots}>
            {colors.map((id) => (
              <View
                key={id}
                style={[
                  styles.dot,
                  { backgroundColor: getColor(id).hex, borderColor: theme.background },
                ]}
              />
            ))}
          </View>
        </View>
        <View>
          <ThemedText type="smallBold" numberOfLines={1}>
            {title}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
            {subtitle}
          </ThemedText>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  cell: {
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.8,
  },
  image: {
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
  dots: {
    position: 'absolute',
    right: Spacing.two,
    bottom: Spacing.two,
    flexDirection: 'row',
    gap: Spacing.half,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
});
