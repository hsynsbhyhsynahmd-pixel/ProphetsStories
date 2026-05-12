import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="stories" />
      <Stack.Screen name="audio_stories" />
      <Stack.Screen name="quran" />
      <Stack.Screen name="azkarScreen" />
      <Stack.Screen name="hadith" />
      <Stack.Screen name="tasbeeh" />
      <Stack.Screen name="qibla" />
      <Stack.Screen name="prayer" />
    </Stack>
  );
}