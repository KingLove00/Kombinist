import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Entry point to the "Bugün ne giysem?" outfit suggestions. */
export function SuggestBanner() {
  const theme = useTheme();
  return (
    <Link href="/suggest" asChild>
      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.banner,
          { backgroundColor: theme.tint },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
          tintColor={theme.onTint}
          size={22}
        />
        <View style={styles.text}>
          <ThemedText type="smallBold" style={{ color: theme.onTint }}>
            Bugün ne giysem?
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.onTint, opacity: 0.85 }}>
            Dolabındaki parçalardan renkleri uyumlu kombinler
          </ThemedText>
        </View>
        <SymbolView
          name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          tintColor={theme.onTint}
          size={16}
        />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginHorizontal: Spacing.three,
    marginTop: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    flex: 1,
  },
});
