// app/notificationManager.ts
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// تكوين كيفية عرض الإشعارات
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export class NotificationManager {
  static isInitialized = false;

  // طلب صلاحيات الإشعارات
  static async requestPermissions(): Promise<boolean> {
    if (this.isInitialized) return true;

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('صلاحيات الإشعارات غير ممنوحة');
      return false;
    }

    this.isInitialized = true;
    return true;
  }

  // إنشاء قناة إشعارات للأندرويد
  static async createNotificationChannel(): Promise<void> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('quran-player', {
        name: 'تشغيل القرآن',
        importance: Notifications.AndroidImportance.HIGH,
        sound: null,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#11998e',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
        showBadge: false,
      });

      await Notifications.setNotificationChannelAsync('adhan-channel', {
        name: 'الأذان',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 500, 250, 500],
        lightColor: '#FFD700',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });
    }
  }

  // عرض إشعار تشغيل القرآن (trigger: null = فوري)
  static async showQuranPlayerNotification(surahName: string, sheikhName: string): Promise<void> {
    try {
      await this.requestPermissions();
      await this.createNotificationChannel();

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎧 يقين الإيمان',
          body: `▶️ ${surahName}  •  ${sheikhName}`,
          // sound: false مش موجود في الـ type الصح، نحذفه ونعتمد على الـ channel
          data: { type: 'quran-player' },
          sticky: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // فوري
      });
    } catch (error) {
      console.log('خطأ في عرض إشعار القرآن:', error);
    }
  }

  // تحديث إشعار المشغل (إيقاف مؤقت / تشغيل)
  static async updateQuranPlayerNotification(surahName: string, isPlaying: boolean): Promise<void> {
    try {
      // أولاً نمسح الإشعار القديم
      const presented = await Notifications.getPresentedNotificationsAsync();
      const existing = presented.find(n => n.request.content.data?.type === 'quran-player');
      if (existing) {
        await Notifications.dismissNotificationAsync(existing.request.identifier);
      }

      // لو شغّال نعرض إشعار جديد، لو واقف مش محتاج إشعار
      if (isPlaying) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🎧 يقين الإيمان',
            body: `▶️ ${surahName}`,
            data: { type: 'quran-player' },
            sticky: true,
            priority: Notifications.AndroidNotificationPriority.HIGH,
          },
          trigger: null,
        });
      }
    } catch (error) {
      console.log('خطأ في تحديث الإشعار:', error);
    }
  }

  // إزالة إشعار المشغل
  static async dismissQuranPlayerNotification(): Promise<void> {
    try {
      const presented = await Notifications.getPresentedNotificationsAsync();
      const existing = presented.find(n => n.request.content.data?.type === 'quran-player');
      if (existing) {
        await Notifications.dismissNotificationAsync(existing.request.identifier);
      }
    } catch (error) {
      console.log('خطأ في إزالة الإشعار:', error);
    }
  }

  // جدولة أذان اليوم بالكامل
  static async scheduleAdhanNotifications(prayerTimes: any, cityName: string): Promise<boolean> {
    try {
      await this.requestPermissions();
      await this.createNotificationChannel();

      // إلغاء كل الجدولة القديمة أولاً
      await Notifications.cancelAllScheduledNotificationsAsync();

      const prayers = [
        { name: 'الفجر',  time: prayerTimes.Fajr,    icon: '🌅' },
        { name: 'الظهر',  time: prayerTimes.Dhuhr,   icon: '☀️' },
        { name: 'العصر',  time: prayerTimes.Asr,     icon: '🌤️' },
        { name: 'المغرب', time: prayerTimes.Maghrib, icon: '🌆' },
        { name: 'العشاء', time: prayerTimes.Isha,    icon: '🌙' },
      ];

      const now = new Date();

      for (const prayer of prayers) {
        const prayerTime = new Date(prayer.time);

        // نجدول بس اللي لسه ما جاش وقته
        if (prayerTime > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `${prayer.icon} حان وقت أذان ${prayer.name}`,
              body: `🕌 ${cityName}  ·  ${prayerTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`,
              data: { type: 'adhan', prayerName: prayer.name },
              priority: Notifications.AndroidNotificationPriority.MAX,
              vibrate: [0, 500, 250, 500],
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: prayerTime,
              channelId: 'adhan-channel',
            },
          });
        }
      }

      console.log('✅ تم جدولة أذان اليوم بنجاح');
      return true;
    } catch (error) {
      console.log('خطأ في جدولة الأذان:', error);
      return false;
    }
  }

  // إشعار فوري عند حلول وقت الصلاة (من الـ timer)
  static async showAdhanNotification(prayerName: string, cityName: string): Promise<void> {
    try {
      await this.requestPermissions();

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `🕌 حان وقت أذان ${prayerName}`,
          body: `حي على الصلاة  ·  ${cityName}`,
          data: { type: 'adhan-now', prayerName },
          priority: Notifications.AndroidNotificationPriority.MAX,
          vibrate: [0, 500, 250, 500],
        },
        trigger: null, // فوري
      });
    } catch (error) {
      console.log('خطأ في عرض إشعار الأذان:', error);
    }
  }
}
