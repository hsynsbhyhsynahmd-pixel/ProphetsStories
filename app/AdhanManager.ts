import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// إعداد كيفية ظهور الإشعار (يظهر بصوت وتنبيه حتى لو التطبيق مفتوح)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// طلب تصريح الإشعارات من المستخدم أول مرة يفتح التطبيق
export const requestNotificationPermissions = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.log('لم يتم إعطاء صلاحية الإشعارات');
    return false;
  }
  return true;
};

// دالة لجدولة الأذان حسب الوقت
export const scheduleAdhan = async (prayerName: string, prayerTime: string) => {
  // prayerTime يجب أن تكون بصيغة "HH:mm" (مثال: "15:30")
  const [hours, minutes] = prayerTime.split(':').map(Number);
  
  const triggerDate = new Date();
  triggerDate.setHours(hours);
  triggerDate.setMinutes(minutes);
  triggerDate.setSeconds(0);

  // إذا كان الوقت قد مر اليوم، نجدوله للغد
  if (triggerDate <= new Date()) {
    triggerDate.setDate(triggerDate.getDate() + 1);
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `حان الآن موعد أذان ${prayerName}`,
      body: `الصلاة خير من النوم - حي على الصلاة`,
      sound: 'adhan.wav', // اسم الملف الذي وضعناه في assets/audio
      data: { screen: 'prayer' },
    },
    trigger: triggerDate,
  });
  
  console.log(`تم جدولة أذان ${prayerName} الساعة ${prayerTime}`);
};

// دالة لمسح كل المواعيد القديمة (تُستخدم عند تحديث المواعيد يومياً)
export const clearAllAdhans = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};