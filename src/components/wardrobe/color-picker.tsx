import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CLOTHING_COLORS, type ColorId } from '@/constants/colors';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ColorPickerProps = {
  value: ColorId | null;
  onChange: (value: ColorId | null) => void;
  /** Colors that can't be chosen (e.g. the primary color in the secondary picker). */
  disabledIds?: ColorId[];
  /** Tapping the selected swatch again clears it. */
  allowDeselect?: boolean;
};

export function ColorPicker({ value, onChange, disabledIds = [], allowDeselect }: ColorPickerProps) {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {CLOTHING_COLORS.map((color) => {
        const selected = value === color.id;
        const disabled = disabledIds.includes(color.id);
        return (
          <Pressable
            key={color.id}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={color.label}
            accessibilityState={{ selected, disabled }}
            onPress={() => onChange(selected && allowDeselect ? null : color.id)}
            style={({ pressed }) => [
              styles.item,
              (pressed || disabled) && styles.dimmed,
            ]}>
            <View
              style={[
                styles.ring,
                { borderColor: selected ? theme.tint : 'transparent' },
              ]}>
              <View
                style={[
                  styles.swatch,
                  { backgroundColor: color.hex, borderColor: theme.border },
                ]}
              />
            </View>
            <ThemedText
              type="small"
              numberOfLines={1}
              themeColor={selected ? 'text' : 'textSecondary'}
              style={styles.label}>
              {color.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const SWATCH = 36;

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.three,
  },
  item: {
    width: '20%',
    alignItems: 'center',
    gap: Spacing.one,
  },
  dimmed: {
    opacity: 0.35,
  },
  ring: {
    padding: 3,
    borderRadius: 999,
    borderWidth: 2,
  },
  swatch: {
    width: SWATCH,
    height: SWATCH,
    borderRadius: SWATCH / 2,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
  },
});
