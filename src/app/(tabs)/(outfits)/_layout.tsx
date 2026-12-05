import { Stack } from 'expo-router';

export default function OutfitsLayout() {
  return (
    <Stack>
      <Stack.Screen name="outfits" options={{ title: 'Kombinlerim' }} />
    </Stack>
  );
}
