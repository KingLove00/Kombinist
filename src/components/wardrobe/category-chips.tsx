import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { CATEGORIES, type CategoryId } from '@/constants/categories';
import { Spacing } from '@/constants/theme';

type CategoryChipsProps =
  | {
      /** Filter mode: adds a "Tümü" chip that maps to `undefined`. */
      includeAll: true;
      value: CategoryId | undefined;
      onChange: (value: CategoryId | undefined) => void;
    }
  | {
      includeAll?: false;
      value: CategoryId | undefined;
      onChange: (value: CategoryId) => void;
    };

export function CategoryChips(props: CategoryChipsProps) {
  const { value } = props;

  const chips = CATEGORIES.map((category) => (
    <Chip
      key={category.id}
      label={category.label}
      selected={value === category.id}
      onPress={() => props.onChange(category.id)}
    />
  ));

  if (props.includeAll) {
    const { onChange } = props;
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollRow}>
        <Chip label="Tümü" selected={value === undefined} onPress={() => onChange(undefined)} />
        {chips}
      </ScrollView>
    );
  }

  return <View style={styles.wrapRow}>{chips}</View>;
}

const styles = StyleSheet.create({
  scrollRow: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
