import { Link, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ClothingThumb } from '@/components/wardrobe/clothing-thumb';
import { Spacing } from '@/constants/theme';
import { useSavedOutfits } from '@/hooks/use-outfits';
import { useTheme } from '@/hooks/use-theme';
import { useClothingItems } from '@/hooks/use-wardrobe';
import { evaluateOutfit } from '@/lib/harmony/outfit';
import type { HarmonyLevel } from '@/lib/harmony/types';
import { outfitDisplayName, resolveOutfitItems } from '@/lib/outfits';
import type { SavedOutfit } from '@/types/outfit';
import type { ClothingItem } from '@/types/wardrobe';

const LEVEL_LABEL: Record<HarmonyLevel, string> = {
  great: 'Çok uyumlu',
  good: 'Uyumlu',
  risky: 'Riskli',
};

const THUMB = 64;

/** "Kombinlerim": the user's saved outfits. */
export default function OutfitsScreen() {
  const theme = useTheme();
  const { data: outfits = [], isPending: outfitsPending } = useSavedOutfits();
  const { data: wardrobe = [], isPending: wardrobePending } = useClothingItems();

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/outfit-builder" asChild>
              <Pressable accessibilityLabel="Kombin oluştur" hitSlop={12}>
                <SymbolView
                  name={{ ios: 'plus', android: 'add', web: 'add' }}
                  tintColor={theme.tint}
                  size={24}
                />
              </Pressable>
            </Link>
          ),
        }}
      />

      {outfitsPending || wardrobePending ? (
        <ActivityIndicator style={styles.loading} />
      ) : (
        <FlatList
          data={outfits}
          keyExtractor={(outfit) => outfit.id}
          renderItem={({ item: outfit }) => (
            <OutfitRow outfit={outfit} items={resolveOutfitItems(outfit, wardrobe)} />
          )}
          contentContainerStyle={[styles.list, outfits.length === 0 && styles.listEmpty]}
          contentInsetAdjustmentBehavior="automatic"
          ListEmptyComponent={
            <View style={styles.empty}>
              <ThemedText type="default" style={styles.emptyTitle}>
                Henüz kayıtlı kombinin yok
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
                Kendi kombinini parça parça oluştur ya da önerilerden beğendiğini kaydet.
              </ThemedText>
              <Link href="/outfit-builder" asChild>
                <Button label="Kombin oluştur" style={styles.emptyButton} />
              </Link>
              <Link href="/suggest" asChild>
                <Button label="Öneri al" variant="secondary" style={styles.emptyButton} />
              </Link>
            </View>
          }
        />
      )}
    </ThemedView>
  );
}

function OutfitRow({ outfit, items }: { outfit: SavedOutfit; items: ClothingItem[] }) {
  const theme = useTheme();
  const level = items.length >= 2 ? evaluateOutfit(items).level : null;
  const visible = items.slice(0, 4);
  const hidden = items.length - visible.length;

  return (
    <Link href={{ pathname: '/outfit/[id]', params: { id: outfit.id } }} asChild>
      <Pressable
        accessibilityLabel={outfitDisplayName(outfit, items)}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: theme.backgroundElement },
          pressed && styles.pressed,
        ]}>
        <View style={styles.thumbs}>
          {visible.map((item) => (
            <ClothingThumb key={item.id} item={item} width={THUMB} />
          ))}
          {hidden > 0 ? (
            <View style={[styles.more, { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="smallBold">+{hidden}</ThemedText>
            </View>
          ) : null}
        </View>
        <View style={styles.cardText}>
          <ThemedText type="smallBold" numberOfLines={1}>
            {outfitDisplayName(outfit, items)}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {items.length} parça
            {level ? ' · ' : ''}
            {level ? (
              <ThemedText
                type="small"
                style={{ color: level === 'risky' ? theme.warning : theme.success }}>
                {LEVEL_LABEL[level]}
              </ThemedText>
            ) : null}
          </ThemedText>
          {outfit.removedItemCount > 0 ? (
            <ThemedText type="small" style={{ color: theme.warning }}>
              {outfit.removedItemCount} parça dolaptan silindi
            </ThemedText>
          ) : null}
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    marginTop: Spacing.six,
  },
  list: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  listEmpty: {
    flexGrow: 1,
  },
  card: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
  pressed: {
    opacity: 0.8,
  },
  thumbs: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  more: {
    width: THUMB,
    height: THUMB * (4 / 3),
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    gap: Spacing.half,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  emptyTitle: {
    fontWeight: 700,
    textAlign: 'center',
  },
  center: {
    textAlign: 'center',
  },
  emptyButton: {
    alignSelf: 'stretch',
  },
});
