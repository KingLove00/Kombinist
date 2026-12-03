import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Spacing } from '@/constants/theme';
import type { PhotoSource } from '@/hooks/use-photo-picker';

export function PhotoSourceButtons({
  onPick,
  variant = 'primary',
}: {
  onPick: (source: PhotoSource) => void;
  variant?: 'primary' | 'secondary';
}) {
  return (
    <View style={styles.row}>
      <Button
        label="Kamera"
        variant={variant}
        onPress={() => onPick('camera')}
        style={styles.button}
      />
      <Button
        label="Galeri"
        variant={variant}
        onPress={() => onPick('library')}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  button: {
    flex: 1,
  },
});
