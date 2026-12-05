import { StyleSheet, View } from 'react-native';

import { HarmonyBadge, InsightBadge } from '@/components/harmony/learning-badge';
import { Spacing } from '@/constants/theme';
import { getStyleInsights } from '@/lib/harmony/insights';
import { evaluateOutfit } from '@/lib/harmony/outfit';
import { itemsKey } from '@/lib/harmony/variant';
import type { ClothingItem } from '@/types/wardrobe';

/** One color explanation plus at most this many styling tips: enough to learn, not a wall of text. */
const MAX_INSIGHTS = 2;

/** Color-harmony line and styling tips for a group of pieces. */
export function OutfitLearning({ items }: { items: ClothingItem[] }) {
  if (items.length < 2) return null;
  const key = itemsKey(items);
  const harmony = evaluateOutfit(items);
  const insights = getStyleInsights(items, key).slice(0, MAX_INSIGHTS);

  return (
    <View style={styles.badges}>
      <HarmonyBadge harmony={harmony} variantKey={key} />
      {insights.map((insight) => (
        <InsightBadge key={insight.id} insight={insight} variantKey={key} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  badges: {
    gap: Spacing.two,
  },
});
