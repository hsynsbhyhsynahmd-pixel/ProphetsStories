import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { useEffect } from 'react';
import { I18nManager } from 'react-native';
import { NotificationManager } from './notificationManager';

let Notifications: any = null;

// محاولة استيراد Notifications - قد يفشل في Expo Go
try {
  Notifications = require('expo-notifications');
} catch (e) {
  console.warn('⚠️ expo-notifications غير متوفر في Expo Go - استخدم Development Build');
}

SplashScreen.preventAutoHideAsync();

// ✅ إشعارات الأذكار اليومية
const AZKAR_REMINDERS = [
  { hour: 5,  minute: 30, body: 'أذكار الصباح 🌅 — اللهم بك أصبحنا وبك أمسينا' },
  { hour: 17, minute: 0,  body: 'أذكار المساء 🌇 — اللهم بك أمسينا وبك أصبحنا' },
  { hour: 12, minute: 0,  body: '🤲 تذكير — سبحان الله وبحمده سبحان الله العظيم' },
  { hour: 21, minute: 0,  body: '🌙 أذكار النوم — باسمك اللهم أموت وأحيا' },
];

async function scheduleAzkarNotifications() {
  if (!Notifications) {
    console.log('⏭️ تخطي جدولة الإشعارات - غير متاح في هذه البيئة');
    return;
  }

  try {
    // إلغاء الإشعارات القديمة للأذكار فقط
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const n of scheduled) {
      if (n.content.data?.type === 'azkar') {
        await Notifications.cancelScheduledNotificationAsync(n.identifier);
      }
    }
    // جدولة إشعارات جديدة
    for (const reminder of AZKAR_REMINDERS) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📿 تذكير بالأذكار',
          body: reminder.body,
          data: { type: 'azkar' },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: reminder.hour,
          minute: reminder.minute,
          channelId: 'prayer-reminders',
        },
      });
    }
    console.log('✅ تم جدولة إشعارات الأذكار');
  } catch (e) {
    console.log('⚠️ خطأ في جدولة الأذكار (قد يكون متوقعاً في Expo Go):', e);
  }
}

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
    try {
      NotificationManager.initialize();
      NotificationManager.setupNotificationListeners();
    } catch (e) {
      console.warn('⚠️ NotificationManager - قد يحتاج Development Build');
    }

    // ✅ جدولة إشعارات أذكار يومية
    scheduleAzkarNotifications();

    // أول ما الخطوط تحمل أو لو حصل "أي" خطأ، افتح الشاشة فوراً
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="prayer" />
      <Stack.Screen name="tribute" />
    </Stack>
  );
}
