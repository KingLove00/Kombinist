import { StyleSheet, View } from 'react-native';

import { CLOTHING_COLORS, type ColorId } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';

const DOT = 22;
const DOT_HIGHLIGHT = 34;

/**
 * Simple color wheel built from plain views: vivid colors sit on the ring by
 * hue (red at the top, clockwise), neutrals sit in the middle. The colors the
 * explanation talks about are drawn larger with a ring.
 */
export function ColorWheel({ highlight, size = 200 }: { highlight: ColorId[]; size?: number }) {
  const theme = useTheme();
  const center = size / 2;
  const radius = center - DOT_HIGHLIGHT / 2 - 4;

  const vivid = CLOTHING_COLORS.filter((c) => !c.neutral && c.hue !== null);
  const neutrals = CLOTHING_COLORS.filter((c) => c.neutral);

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityLabel="Renk çemberi">
      <View
        style={[
          styles.ring,
          {
            left: center - radius,
            top: center - radius,
            width: radius * 2,
            height: radius * 2,
            borderRadius: radius,
            borderColor: theme.border,
          },
        ]}
      />
      {vivid.map((color) => {
        const angle = ((color.hue ?? 0) * Math.PI) / 180;
        const isOn = highlight.includes(color.id);
        const d = isOn ? DOT_HIGHLIGHT : DOT;
        return (
          <View
            key={color.id}
            style={[
              styles.dot,
              {
                width: d,
                height: d,
                borderRadius: d / 2,
                left: center + radius * Math.sin(angle) - d / 2,
                top: center - radius * Math.cos(angle) - d / 2,
                backgroundColor: color.hex,
                borderColor: isOn ? theme.text : theme.background,
                borderWidth: isOn ? 3 : 1,
                opacity: highlight.length === 0 || isOn ? 1 : 0.45,
              },
            ]}
          />
        );
      })}
      <View style={[styles.neutrals, { width: radius, left: center - radius / 2, top: center - 28 }]}>
        {neutrals.map((color) => {
          const isOn = highlight.includes(color.id);
          const d = isOn ? DOT + 6 : DOT - 6;
          return (
            <View
              key={color.id}
              style={{
                width: d,
                height: d,
                borderRadius: d / 2,
                backgroundColor: color.hex,
                borderColor: isOn ? theme.text : theme.border,
                borderWidth: isOn ? 3 : StyleSheet.hairlineWidth,
                opacity: highlight.length === 0 || isOn ? 1 : 0.45,
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  dot: {
    position: 'absolute',
  },
  neutrals: {
    position: 'absolute',
    height: 56,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
});
