import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ColorWheel } from '@/components/harmony/color-wheel';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { isCategoryId } from '@/constants/categories';
import { isColorId } from '@/constants/colors';
import { isLearningTopicId, LEARNING_TOPICS, topicText } from '@/constants/learning-topics';
import { Spacing } from '@/constants/theme';

/** Detail sheet for a learning topic (color rule or styling tip). */
export default function LearningTopicSheet() {
  const params = useLocalSearchParams<{
    topic: string;
    colors?: string;
    categories?: string;
    v?: string;
  }>();
  const colors = (params.colors ?? '').split(',').filter(isColorId);
  const categories = (params.categories ?? '').split(',').filter(isCategoryId);
  const variant = Number(params.v ?? 0) || 0;

  if (!isLearningTopicId(params.topic)) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="small" themeColor="textSecondary">
          Açıklama bulunamadı.
        </ThemedText>
      </ThemedView>
    );
  }

  const topic = LEARNING_TOPICS[params.topic];

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: topic.title }} />
      <ScrollView contentContainerStyle={styles.content}>
        {topic.kind === 'color' ? (
          <View style={styles.wheel}>
            <ColorWheel highlight={colors} />
          </View>
        ) : null}

        <ThemedText type="default" style={styles.summary}>
          {topicText(params.topic, { colors, categories }, variant)}
        </ThemedText>

        <ThemedText type="small" themeColor="textSecondary" style={styles.body}>
          {topic.body}
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.tip}>
          <ThemedText type="smallBold">İpucu</ThemedText>
          <ThemedText type="small">{topic.tip}</ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  wheel: {
    alignItems: 'center',
  },
  summary: {
    fontWeight: 700,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  tip: {
    gap: Spacing.one,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
});
