import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { OutfitLearning } from '@/components/outfit/outfit-learning';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ClothingThumb } from '@/components/wardrobe/clothing-thumb';
import { getCategoryLabel, type CategoryId } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { useCreateOutfit, useSavedOutfit, useUpdateOutfit } from '@/hooks/use-outfits';
import { useTheme } from '@/hooks/use-theme';
import { useClothingItems } from '@/hooks/use-wardrobe';
import { OUTFIT_ORDER } from '@/lib/harmony/outfit';
import { evaluateItemPair } from '@/lib/harmony/pair';
import type { HarmonyLevel } from '@/lib/harmony/types';
import { generatedOutfitName, MIN_OUTFIT_ITEMS } from '@/lib/outfits';
import type { SavedOutfit } from '@/types/outfit';
import type { ClothingItem } from '@/types/wardrobe';

type Selection = Partial<Record<CategoryId, string>>;

const THUMB = 76;

/** One piece per category; later ids win when two share a category. */
function selectionFrom(itemIds: string[], wardrobe: ClothingItem[]): Selection {
  const selection: Selection = {};
  for (const id of itemIds) {
    const item = wardrobe.find((i) => i.id === id);
    if (item) selection[item.category] = item.id;
  }
  return selection;
}

/**
 * Create or edit an outfit. Params:
 * - `outfitId`: edit this saved outfit
 * - `itemIds`: comma-separated ids to start from (e.g. a suggestion)
 */
export default function OutfitBuilderScreen() {
  const params = useLocalSearchParams<{ outfitId?: string; itemIds?: string }>();
  const { data: wardrobe = [], isPending: wardrobePending } = useClothingItems();
  const { data: outfit, isPending: outfitPending } = useSavedOutfit(params.outfitId);
  const editing = !!params.outfitId;

  if (wardrobePending || (editing && outfitPending)) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  const initialIds = editing ? (outfit?.itemIds ?? []) : (params.itemIds ?? '').split(',');
  return (
    <OutfitBuilder
      key={params.outfitId ?? params.itemIds ?? 'new'}
      wardrobe={wardrobe}
      outfit={editing ? (outfit ?? null) : null}
      initialSelection={selectionFrom(initialIds.filter(Boolean), wardrobe)}
    />
  );
}

function OutfitBuilder({
  wardrobe,
  outfit,
  initialSelection,
}: {
  wardrobe: ClothingItem[];
  outfit: SavedOutfit | null;
  initialSelection: Selection;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const createOutfit = useCreateOutfit();
  const updateOutfit = useUpdateOutfit();

  const [selection, setSelection] = useState<Selection>(initialSelection);
  const [name, setName] = useState(outfit?.name ?? '');

  const selectedItems = OUTFIT_ORDER.map((c) => selection[c])
    .map((id) => wardrobe.find((item) => item.id === id))
    .filter((item): item is ClothingItem => item !== undefined);
  const canSave = selectedItems.length >= MIN_OUTFIT_ITEMS;
  const saving = createOutfit.isPending || updateOutfit.isPending;

  function toggle(item: ClothingItem) {
    setSelection((current) => ({
      ...current,
      [item.category]: current[item.category] === item.id ? undefined : item.id,
    }));
  }

  function handleSave() {
    if (!canSave) return;
    const input = {
      name: name.trim() || null,
      itemIds: selectedItems.map((item) => item.id),
    };
    const onError = () => Alert.alert('Kaydedilemedi', 'Kombin kaydedilirken bir hata oluştu.');

    if (outfit) {
      updateOutfit.mutate({ id: outfit.id, patch: input }, { onSuccess: () => router.back(), onError });
    } else {
      createOutfit.mutate(input, {
        onSuccess: () => {
          router.back();
          Alert.alert('Kombin kaydedildi', '"Kombinlerim" sekmesinden ulaşabilirsin.');
        },
        onError,
      });
    }
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: outfit ? 'Kombini düzenle' : 'Kombin oluştur' }} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets>
        <ThemedText type="small" themeColor="textSecondary">
          Her kategoriden en fazla bir parça seç. Seçtikçe diğer parçaların üzerinde uyum noktası
          belirir: <ThemedText type="small" style={{ color: theme.success }}>yeşil</ThemedText> çok
          uyumlu, <ThemedText type="small" style={{ color: theme.warning }}>turuncu</ThemedText>{' '}
          riskli.
        </ThemedText>

        {OUTFIT_ORDER.map((category) => (
          <CategoryPicker
            key={category}
            category={category}
            items={wardrobe.filter((item) => item.category === category)}
            selectedId={selection[category]}
            others={selectedItems.filter((item) => item.category !== category)}
            onToggle={toggle}
          />
        ))}

        {canSave ? (
          <OutfitLearning items={selectedItems} />
        ) : (
          <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
            Kombini görmek için en az {MIN_OUTFIT_ITEMS} parça seç.
          </ThemedText>
        )}

        <View style={styles.nameSection}>
          <ThemedText type="smallBold">Kombin adı</ThemedText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={
              selectedItems.length > 0 ? generatedOutfitName(selectedItems) : 'Örn. Hafta sonu'
            }
            placeholderTextColor={theme.textSecondary}
            maxLength={40}
            returnKeyType="done"
            style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
          />
          <ThemedText type="small" themeColor="textSecondary">
            Boş bırakırsan renklerden bir isim verilir.
          </ThemedText>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.three), borderColor: theme.border },
        ]}>
        <Button label="Kaydet" onPress={handleSave} disabled={!canSave} loading={saving} />
      </View>
    </ThemedView>
  );
}

/** Worst pairing of `item` with the already selected pieces, or null if none. */
function fitWith(item: ClothingItem, others: ClothingItem[]): HarmonyLevel | null {
  if (others.length === 0) return null;
  const scores = others.map((other) => evaluateItemPair(item, other));
  return scores.reduce((a, b) => (b.score < a.score ? b : a)).level;
}

function CategoryPicker({
  category,
  items,
  selectedId,
  others,
  onToggle,
}: {
  category: CategoryId;
  items: ClothingItem[];
  selectedId: string | undefined;
  others: ClothingItem[];
  onToggle: (item: ClothingItem) => void;
}) {
  const theme = useTheme();

  return (
    <View style={styles.section}>
      <ThemedText type="smallBold">{getCategoryLabel(category)}</ThemedText>
      {items.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          Bu kategoride parça yok.
        </ThemedText>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}>
          {items.map((item) => {
            const selected = item.id === selectedId;
            const fit = selected ? null : fitWith(item, others);
            return (
              <Pressable
                key={item.id}
                onPress={() => onToggle(item)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={item.name ?? getCategoryLabel(item.category)}
                style={({ pressed }) => [
                  styles.option,
                  { borderColor: selected ? theme.tint : 'transparent' },
                  pressed && styles.pressed,
                ]}>
                <ClothingThumb item={item} width={THUMB} />
                {fit === 'great' || fit === 'risky' ? (
                  <View
                    style={[
                      styles.fitDot,
                      {
                        backgroundColor: fit === 'great' ? theme.success : theme.warning,
                        borderColor: theme.background,
                      },
                    ]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      )}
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
    gap: Spacing.four,
  },
  center: {
    textAlign: 'center',
  },
  section: {
    gap: Spacing.two,
  },
  row: {
    gap: Spacing.two,
  },
  option: {
    padding: 2,
    borderWidth: 2,
    borderRadius: Spacing.two + 2,
  },
  pressed: {
    opacity: 0.7,
  },
  fitDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  nameSection: {
    gap: Spacing.two,
  },
  input: {
    fontSize: 16,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
  footer: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
