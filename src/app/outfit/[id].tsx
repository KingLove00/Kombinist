import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { OutfitLearning } from '@/components/outfit/outfit-learning';
import { OutfitPieces } from '@/components/outfit/outfit-pieces';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useDeleteOutfit, useSavedOutfit } from '@/hooks/use-outfits';
import { useTheme } from '@/hooks/use-theme';
import { useClothingItems } from '@/hooks/use-wardrobe';
import { outfitDisplayName, resolveOutfitItems } from '@/lib/outfits';

/** A saved outfit: its pieces, what makes it work, edit and delete. */
export default function OutfitDetailScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: outfit, isPending: outfitPending } = useSavedOutfit(id);
  const { data: wardrobe = [], isPending: wardrobePending } = useClothingItems();
  const deleteOutfit = useDeleteOutfit();

  if (outfitPending || wardrobePending) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (!outfit) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="small" themeColor="textSecondary">
          Bu kombin bulunamadı.
        </ThemedText>
      </ThemedView>
    );
  }

  const items = resolveOutfitItems(outfit, wardrobe);
  const outfitId = outfit.id;

  function handleDelete() {
    Alert.alert('Kombini sil', 'Bu kombin "Kombinlerim" listesinden silinecek. Parçalar dolabında kalır.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () =>
          deleteOutfit.mutate(outfitId, {
            onSuccess: () => router.back(),
            onError: () => Alert.alert('Silinemedi', 'Kombin silinirken bir hata oluştu.'),
          }),
      },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: outfitDisplayName(outfit, items) }} />
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        {outfit.removedItemCount > 0 ? (
          <ThemedText type="small" style={{ color: theme.warning }}>
            {outfit.removedItemCount} parça dolabından silindiği için bu kombinden çıkarıldı.
            Düzenleyerek yerine yeni bir parça seçebilirsin.
          </ThemedText>
        ) : null}

        <OutfitPieces items={items} />
        <OutfitLearning items={items} />

        <View style={styles.actions}>
          <Link
            href={{ pathname: '/outfit-builder', params: { outfitId: outfit.id } }}
            asChild>
            <Button label="Düzenle" variant="secondary" />
          </Link>
          <Button
            label="Kombini sil"
            variant="destructive"
            onPress={handleDelete}
            loading={deleteOutfit.isPending}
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
    gap: Spacing.three,
  },
  actions: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
});
