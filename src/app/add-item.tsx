import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  ClothingDetailsForm,
  isDetailsComplete,
  type ClothingDetails,
} from '@/components/wardrobe/clothing-details-form';
import { PhotoSourceButtons } from '@/components/wardrobe/photo-source-buttons';
import { Spacing } from '@/constants/theme';
import { usePhotoPicker, type PhotoSource } from '@/hooks/use-photo-picker';
import { useTheme } from '@/hooks/use-theme';
import { useAddClothingItem } from '@/hooks/use-wardrobe';

const EMPTY_DETAILS: ClothingDetails = {
  category: undefined,
  primaryColor: null,
  secondaryColor: null,
  name: '',
};

export default function AddItemScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const photoWidth = windowWidth - Spacing.three * 2;
  const { pickPhoto } = usePhotoPicker();
  const addItem = useAddClothingItem();

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [details, setDetails] = useState<ClothingDetails>(EMPTY_DETAILS);

  const canSave = photoUri !== null && isDetailsComplete(details);

  async function handlePick(source: PhotoSource) {
    try {
      const uri = await pickPhoto(source);
      if (uri) setPhotoUri(uri);
    } catch {
      Alert.alert('Fotoğraf alınamadı', 'Lütfen tekrar dene.');
    }
  }

  function handleSave() {
    if (!photoUri || !isDetailsComplete(details)) return;
    addItem.mutate(
      {
        sourceImageUri: photoUri,
        category: details.category,
        primaryColor: details.primaryColor,
        secondaryColor: details.secondaryColor,
        name: details.name.trim() || null,
      },
      {
        onSuccess: () => router.back(),
        onError: () => Alert.alert('Kaydedilemedi', 'Kıyafet kaydedilirken bir hata oluştu.'),
      }
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets>
        {photoUri ? (
          <View style={styles.photoSection}>
            <Image
              source={{ uri: photoUri }}
              style={[styles.photo, { width: photoWidth, height: photoWidth * (4 / 3) }]}
              contentFit="cover"
            />
            <PhotoSourceButtons onPick={handlePick} variant="secondary" />
          </View>
        ) : (
          <View
            style={[
              styles.placeholder,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <ThemedText type="smallBold">Kıyafetin fotoğrafını ekle</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
              Düz bir zemin üzerinde, parçanın tamamı görünecek şekilde çekmen önerilir.
            </ThemedText>
            <PhotoSourceButtons onPick={handlePick} />
          </View>
        )}

        <ClothingDetailsForm value={details} onChange={setDetails} />
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.three), borderColor: theme.border },
        ]}>
        <Button
          label="Kaydet"
          onPress={handleSave}
          disabled={!canSave}
          loading={addItem.isPending}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.four,
  },
  photoSection: {
    gap: Spacing.two,
  },
  photo: {
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
  placeholder: {
    alignItems: 'stretch',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  center: {
    textAlign: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.two,
  },
  footer: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
