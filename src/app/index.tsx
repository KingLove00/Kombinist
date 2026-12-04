import { Link, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/button';
import { SuggestBanner } from '@/components/harmony/suggest-banner';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CategoryChips } from '@/components/wardrobe/category-chips';
import { ClothingGridItem } from '@/components/wardrobe/clothing-grid-item';
import type { CategoryId } from '@/constants/categories';
import { getCategoryLabel } from '@/constants/categories';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useClothingItems } from '@/hooks/use-wardrobe';

const COLUMNS = 2;
const GAP = Spacing.three;
const PADDING = Spacing.three;

export default function WardrobeScreen() {
  const theme = useTheme();
  const [category, setCategory] = useState<CategoryId | undefined>(undefined);
  const { data: items = [], isPending, isError, refetch } = useClothingItems({ category });
  const { data: allItems = [] } = useClothingItems();
  const { width } = useWindowDimensions();
  const cellWidth = (width - PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS;

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/add-item" asChild>
              <Pressable accessibilityLabel="Kıyafet ekle" hitSlop={12}>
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

      {allItems.length > 0 ? <SuggestBanner /> : null}

      <View style={styles.filters}>
        <CategoryChips includeAll value={category} onChange={setCategory} />
      </View>

      {isPending ? (
        <ActivityIndicator style={styles.loading} />
      ) : isError ? (
        <EmptyState
          title="Dolap yüklenemedi"
          message="Bir hata oluştu."
          actionLabel="Tekrar dene"
          onAction={() => refetch()}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={COLUMNS}
          renderItem={({ item }) => <ClothingGridItem item={item} width={cellWidth} />}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[styles.list, items.length === 0 && styles.listEmpty]}
          contentInsetAdjustmentBehavior="automatic"
          ListEmptyComponent={
            category ? (
              <EmptyState
                title={`${getCategoryLabel(category)} kategorisinde parça yok`}
                message="Başka bir kategori seç veya yeni bir kıyafet ekle."
              />
            ) : (
              <EmptyState
                title="Dolabın boş"
                message="İlk kıyafetini fotoğrafla ve dolabını oluşturmaya başla."
                actionLabel="Kıyafet ekle"
                actionHref="/add-item"
              />
            )
          }
        />
      )}
    </ThemedView>
  );
}

function EmptyState({
  title,
  message,
  actionLabel,
  actionHref,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: '/add-item';
  onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      <ThemedText type="default" style={styles.emptyTitle}>
        {title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.emptyMessage}>
        {message}
      </ThemedText>
      {actionLabel && actionHref ? (
        <Link href={actionHref} asChild>
          <Button label={actionLabel} style={styles.emptyButton} />
        </Link>
      ) : actionLabel ? (
        <Button label={actionLabel} onPress={onAction} style={styles.emptyButton} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filters: {
    paddingVertical: Spacing.two,
  },
  loading: {
    marginTop: Spacing.six,
  },
  list: {
    padding: PADDING,
    gap: GAP,
  },
  listEmpty: {
    flexGrow: 1,
  },
  row: {
    gap: GAP,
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
  emptyMessage: {
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: Spacing.two,
  },
});
