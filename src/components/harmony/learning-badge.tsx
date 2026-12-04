import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import type { CategoryId } from '@/constants/categories';
import type { ColorId } from '@/constants/colors';
import { LEARNING_TOPICS, topicText } from '@/constants/learning-topics';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { HarmonyResult, LearningTopicId, StyleInsight } from '@/lib/harmony/types';
import { pickVariant } from '@/lib/harmony/variant';

type Tone = 'success' | 'warning' | 'info';

type LearningBadgeProps = {
  topic: LearningTopicId;
  colors: ColorId[];
  categories?: CategoryId[];
  /** Picks the wording; use the ids of the items being explained. */
  variantKey: string;
  tone: Tone;
};

const ICONS = {
  success: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  warning: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
  info: { ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' },
} as const;

/**
 * One-line, tappable explanation. Tapping opens the topic's detail sheet,
 * which shows the same wording plus a short lesson.
 */
export function LearningBadge({
  topic,
  colors,
  categories = [],
  variantKey,
  tone,
}: LearningBadgeProps) {
  const theme = useTheme();
  const variant = pickVariant(LEARNING_TOPICS[topic].variants.length, `${topic}:${variantKey}`);
  const text = topicText(topic, { colors, categories }, variant);
  const accent = { success: theme.success, warning: theme.warning, info: theme.tint }[tone];

  return (
    <Link
      href={{
        pathname: '/learn/[topic]',
        params: {
          topic,
          colors: colors.join(','),
          categories: categories.join(','),
          v: String(variant),
        },
      }}
      asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Açıklamanın ayrıntısını açar"
        hitSlop={4}
        style={({ pressed }) => [
          styles.badge,
          { backgroundColor: theme.backgroundElement },
          pressed && styles.pressed,
        ]}>
        <SymbolView name={ICONS[tone]} tintColor={accent} size={18} />
        <View style={styles.textWrap}>
          <ThemedText type="small" style={styles.text}>
            {text}
          </ThemedText>
        </View>
        <SymbolView
          name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          tintColor={theme.textSecondary}
          size={14}
        />
      </Pressable>
    </Link>
  );
}

/** Color-harmony explanation for a pair or an outfit. */
export function HarmonyBadge({ harmony, variantKey }: { harmony: HarmonyResult; variantKey: string }) {
  return (
    <LearningBadge
      topic={harmony.rule}
      colors={harmony.colors}
      variantKey={variantKey}
      tone={harmony.level === 'risky' ? 'warning' : 'success'}
    />
  );
}

/** Styling tip that goes beyond color (proportions, layering, texture...). */
export function InsightBadge({ insight, variantKey }: { insight: StyleInsight; variantKey: string }) {
  return (
    <LearningBadge
      topic={insight.id}
      colors={insight.colors}
      categories={insight.categories}
      variantKey={variantKey}
      tone="info"
    />
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
  pressed: {
    opacity: 0.7,
  },
  textWrap: {
    flex: 1,
  },
  text: {
    lineHeight: 18,
  },
});
