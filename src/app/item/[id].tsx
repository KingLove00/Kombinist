import { Image } from 'expo-image';
import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  ClothingDetailsForm,
  isDetailsComplete,
  type ClothingDetails,
} from '@/components/wardrobe/clothing-details-form';
import { getCategoryLabel } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { imageStorage } from '@/data';
import { useOutfitsWithItem } from '@/hooks/use-outfits';
import { useTheme } from '@/hooks/use-theme';
import {
  useClothingItem,
  useDeleteClothingItem,
  useUpdateClothingItem,
} from '@/hooks/use-wardrobe';
import type { ClothingItem } from '@/types/wardrobe';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: item, isPending } = useClothingItem(id);

  if (isPending) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (!item) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="small" themeColor="textSecondary">
          Bu kıyafet bulunamadı.
        </ThemedText>
      </ThemedView>
    );
  }

  // Keyed so the form resets if the route param changes.
  return <ItemDetail key={item.id} item={item} />;
}

function toDetails(item: ClothingItem): ClothingDetails {
  return {
    category: item.category,
    primaryColor: item.primaryColor,
    secondaryColor: item.secondaryColor,
    name: item.name ?? '',
  };
}

function ItemDetail({ item }: { item: ClothingItem }) {
  const theme = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const photoWidth = windowWidth - Spacing.three * 2;
  const updateItem = useUpdateClothingItem();
  const deleteItem = useDeleteClothingItem();
  const { data: outfitsWithItem = [] } = useOutfitsWithItem(item.id);

  const [details, setDetails] = useState<ClothingDetails>(() => toDetails(item));
  const original = toDetails(item);
  const isDirty =
    details.category !== original.category ||
    details.primaryColor !== original.primaryColor ||
    details.secondaryColor !== original.secondaryColor ||
    details.name.trim() !== original.name;

  function handleSave() {
    if (!isDetailsComplete(details)) return;
    updateItem.mutate(
      {
        id: item.id,
        patch: {
          category: details.category,
          primaryColor: details.primaryColor,
          secondaryColor: details.secondaryColor,
          name: details.name.trim() || null,
        },
      },
      {
        onError: () => Alert.alert('Kaydedilemedi', 'Değişiklikler kaydedilirken bir hata oluştu.'),
      }
    );
  }

  function runDelete(outfits: 'delete' | 'keep') {
    deleteItem.mutate(
      { id: item.id, outfits },
      {
        onSuccess: () => router.back(),
        onError: () => Alert.alert('Silinemedi', 'Kıyafet silinirken bir hata oluştu.'),
      }
    );
  }

  function handleDelete() {
    const outfitCount = outfitsWithItem.length;
    if (outfitCount === 0) {
      Alert.alert('Kıyafeti sil', 'Bu kıyafet dolabından kalıcı olarak silinecek.', [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: () => runDelete('keep') },
      ]);
      return;
    }

    // Android shows at most three buttons, which is exactly what we need.
    Alert.alert(
      'Kıyafeti sil',
      outfitCount === 1
        ? 'Bu parça 1 kayıtlı kombinde var. O kombini de silmek ister misin?'
        : `Bu parça ${outfitCount} kayıtlı kombinde var. O kombinleri de silmek ister misin?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sadece parçayı sil', onPress: () => runDelete('keep') },
        {
          text: outfitCount === 1 ? 'Kombini de sil' : 'Kombinleri de sil',
          style: 'destructive',
          onPress: () => runDelete('delete'),
        },
      ]
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: item.name ?? getCategoryLabel(item.category) }} />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets>
        <Image
          source={{ uri: imageStorage.getUri(item.imagePath) }}
          style={[
            styles.photo,
            {
              width: photoWidth,
              height: photoWidth * (4 / 3),
              backgroundColor: theme.backgroundElement,
            },
          ]}
          contentFit="cover"
        />

        <Link href={{ pathname: '/matches/[id]', params: { id: item.id } }} asChild>
          <Button label="Bununla ne giyerim?" />
        </Link>

        <ClothingDetailsForm value={details} onChange={setDetails} />

        <View style={styles.actions}>
          <Button
            label="Değişiklikleri kaydet"
            onPress={handleSave}
            disabled={!isDirty || !isDetailsComplete(details)}
            loading={updateItem.isPending}
          />
          <Button
            label="Kıyafeti sil"
            variant="destructive"
            onPress={handleDelete}
            loading={deleteItem.isPending}
          />
        </View>
      </ScrollView>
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
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
  photo: {
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
  actions: {
    gap: Spacing.two,
  },
});
