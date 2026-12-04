import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // Local data never changes behind our back; mutations invalidate explicitly.
          queries: { staleTime: Infinity, retry: false },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Screen name="index" options={{ title: 'Dolabım' }} />
          <Stack.Screen
            name="add-item"
            options={{ title: 'Kıyafet ekle', presentation: 'modal' }}
          />
          <Stack.Screen name="item/[id]" options={{ title: '' }} />
          <Stack.Screen name="matches/[id]" options={{ title: 'Bununla ne giyerim?' }} />
          <Stack.Screen name="suggest" options={{ title: 'Bugün ne giysem?' }} />
          <Stack.Screen
            name="learn/[topic]"
            options={{
              title: '',
              presentation: 'formSheet',
              sheetGrabberVisible: true,
              sheetAllowedDetents: [0.75, 1],
            }}
          />
        </Stack>
        <AnimatedSplashOverlay />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
