import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';
import { imageStorage } from '@/data';
import { useTheme } from '@/hooks/use-theme';
import type { ClothingItem } from '@/types/wardrobe';

/** 3:4 photo of an item at a fixed width. */
export function ClothingThumb({ item, width }: { item: ClothingItem; width: number }) {
  const theme = useTheme();
  return (
    <Image
      source={{ uri: imageStorage.getUri(item.imagePath) }}
      style={[
        styles.image,
        { width, height: width * (4 / 3), backgroundColor: theme.backgroundElement },
      ]}
      contentFit="cover"
      transition={150}
      recyclingKey={item.id}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    borderRadius: Spacing.two,
    borderCurve: 'continuous',
  },
});
