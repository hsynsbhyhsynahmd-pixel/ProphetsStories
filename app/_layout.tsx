import { useEffect } from 'react';
import { I18nManager } from 'react-native';
import { Stack, SplashScreen } from 'expo-router';
import { useFonts } from 'expo-font';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { NotificationManager } from './notificationManager';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...Ionicons.font,
    ...MaterialCommunityIcons.font,
    ...FontAwesome5.font,
  });

  useEffect(() => {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);

    // تهيئة الإشعارات
    NotificationManager.initialize();
    NotificationManager.setupNotificationListeners();

    // أول ما الخطوط تحمل أو لو حصل "أي" خطأ، افتح الشاشة فوراً
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="prayer" />
    </Stack>
  );
}