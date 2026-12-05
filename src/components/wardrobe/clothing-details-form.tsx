import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CategoryChips } from '@/components/wardrobe/category-chips';
import { ColorPicker } from '@/components/wardrobe/color-picker';
import type { CategoryId } from '@/constants/categories';
import type { ColorId } from '@/constants/colors';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ClothingDetails = {
  category: CategoryId | undefined;
  primaryColor: ColorId | null;
  secondaryColor: ColorId | null;
  name: string;
};

type ClothingDetailsFormProps = {
  value: ClothingDetails;
  onChange: (value: ClothingDetails) => void;
};

/** Category, color and name fields shared by the add and edit screens. */
export function ClothingDetailsForm({ value, onChange }: ClothingDetailsFormProps) {
  const theme = useTheme();
  const set = (patch: Partial<ClothingDetails>) => onChange({ ...value, ...patch });

  return (
    <View style={styles.form}>
      <Section title="Kategori">
        <CategoryChips value={value.category} onChange={(category) => set({ category })} />
      </Section>

      <Section title="Ana renk">
        <ColorPicker
          value={value.primaryColor}
          onChange={(primaryColor) =>
            set({
              primaryColor,
              secondaryColor: value.secondaryColor === primaryColor ? null : value.secondaryColor,
            })
          }
        />
      </Section>

      <Section title="İkinci renk" hint="İsteğe bağlı: desenli veya çok renkli parçalar için">
        <ColorPicker
          value={value.secondaryColor}
          onChange={(secondaryColor) => set({ secondaryColor })}
          disabledIds={value.primaryColor ? [value.primaryColor] : []}
          allowDeselect
        />
      </Section>

      <Section title="İsim" hint="İsteğe bağlı">
        <TextInput
          value={value.name}
          onChangeText={(name) => set({ name })}
          placeholder="Örn. Beyaz keten gömlek"
          placeholderTextColor={theme.textSecondary}
          maxLength={60}
          returnKeyType="done"
          style={[
            styles.input,
            { backgroundColor: theme.backgroundElement, color: theme.text },
          ]}
        />
      </Section>
    </View>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View>
        <ThemedText type="smallBold">{title}</ThemedText>
        {hint ? (
          <ThemedText type="small" themeColor="textSecondary">
            {hint}
          </ThemedText>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function isDetailsComplete(
  details: ClothingDetails
): details is ClothingDetails & { category: CategoryId; primaryColor: ColorId } {
  return details.category !== undefined && details.primaryColor !== null;
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
  section: {
    gap: Spacing.two,
  },
  input: {
    fontSize: 16,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    borderCurve: 'continuous',
  },
});
