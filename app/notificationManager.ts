// app/notificationManager.ts - مدير الإشعارات المتكامل للتطبيق
// Compatible with Expo 52 + React 19

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

let Notifications: any = null;
try {
  Notifications = require('expo-notifications');
} catch (e) {
  console.warn('⚠️ expo-notifications غير متوفر');
}

// نوع بيانات أوقات الصلاة
interface PrayerTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

// نوع بيانات الإعدادت
interface NotificationSettings {
  enableAdhan: boolean;
  enableIqamah: boolean;
  enablePrayerReminders: boolean;
  iqamahDelayMinutes: number;
  reminderIntervalMinutes: number;
  cityName: string;
}

export class NotificationManager {
  static isInitialized = false;
  static scheduledNotificationIds: string[] = [];
  static reminderIntervalId: ReturnType<typeof setInterval> | null = null;
  static quranPlayerNotificationId: string = 'quran-player-notification'; // ✅ ID ثابت للإشعار
  static settings: NotificationSettings = {
    enableAdhan: true,
    enableIqamah: true,
    enablePrayerReminders: true,
    iqamahDelayMinutes: 15,
    reminderIntervalMinutes: 30,
    cityName: 'القاهرة',
  };

  /**
   * التحقق من توفر Notifications
   */
  private static isNotificationsAvailable(): boolean {
    if (!Notifications) {
      console.warn('⚠️ expo-notifications غير متوفر');
      return false;
    }
    return true;
  }

  // ============================================
  // الإعداد والتهيئة
  // ============================================

  /**
   * تكوين كيفية التعامل مع الإشعارات الواردة
   */
  static setNotificationHandler() {
    if (!this.isNotificationsAvailable()) return;
    
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  }

  /**
   * طلب صلاحيات الإشعارات من المستخدم
   */
  static async requestPermissions(): Promise<boolean> {
    if (!this.isNotificationsAvailable()) return false;
    if (this.isInitialized) return true;

    try {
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
    } catch (error) {
      console.log('خطأ في طلب صلاحيات الإشعارات:', error);
      return false;
    }
  }

  /**
   * إنشاء قنوات الإشعارات للأندرويد
   */
  static async createNotificationChannels(): Promise<void> {
    if (!this.isNotificationsAvailable()) return;
    if (Platform.OS === 'android') {
      // قناة تشغيل القرآن
      await Notifications.setNotificationChannelAsync('quran-player', {
        name: 'تشغيل القرآن',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#11998e',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
        showBadge: false,
      });

      // قناة الأذان والإقامة
      await Notifications.setNotificationChannelAsync('adhan-channel', {
        name: 'الأذان والإقامة',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 500, 250, 500, 1000],
        lightColor: '#FFD700',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });

      // قناة تذكيرات الصلاة
      await Notifications.setNotificationChannelAsync('prayer-reminders', {
        name: 'تذكيرات الصلاة',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: null,
        vibrationPattern: [0, 200],
        lightColor: '#11998e',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
      });
    }
  }

  // ============================================
  // مشغل إشعارات القرآن
  // ============================================

  /**
   * عرض إشعار مشغل القرآن مع أزرار التحكم
   * ✅ استخدام ID ثابت لتجنب التكرار
   */
  static async showQuranPlayerNotification(
    surahName: string,
    sheikhName: string,
    isPlaying: boolean = true
  ): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      await this.requestPermissions();
      await this.createNotificationChannels();

      // تحديد أيقونة وأزرار بناءً على حالة التشغيل
      const playButtonTitle = isPlaying ? '⏸️ إيقاف' : '▶️ تشغيل';
      const status = isPlaying ? '▶️ يشغل' : '⏸️ موقوف';

      // إنشاء إشعار مع أزرار (للأندرويد فقط - iOS لا يدعم أزرار التفاعل)
      const notificationContent: Notifications.NotificationContentInput = {
        title: '🎧 يقين الإيمان',
        body: `${status} · ${surahName}`,
        subtitle: `القارئ: ${sheikhName}`,
        data: {
          type: 'quran-player',
          surahName,
          sheikhName,
          isPlaying,
        },
        sticky: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        categoryIdentifier: Platform.OS === 'android' ? 'QURAN_PLAYER' : undefined,
        vibrate: [0, 250, 250, 250],
        color: '#11998e', // لون أخضر يطابق التطبيق
      };

      // عرض الإشعار الفوري (استخدام نفس ID لتحديث بدلاً من إنشاء جديد)
      if (Platform.OS === 'android') {
        // حذف الإشعار القديم أولاً إن وجد
        const presented = await Notifications.getPresentedNotificationsAsync();
        const existing = presented.filter(n => n.request.content.data?.type === 'quran-player');
        for (const notification of existing) {
          try {
            await Notifications.dismissNotificationAsync(notification.request.identifier);
          } catch (e) {
            // تجاهل الأخطاء
          }
        }
      }

      await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: null,
      });

      console.log(`✅ عرض إشعار القرآن: ${surahName} - ${sheikhName} (${isPlaying ? 'يشغل' : 'موقوف'})`);
    } catch (error) {
      console.log('خطأ في عرض إشعار القرآن:', error);
    }
  }

  /**
   * تحديث إشعار مشغل القرآن (تشغيل/إيقاف مؤقت)
   * ✅ استخدام نفس الإشعار (تحديث بدلاً من إنشاء جديد)
   */
  static async updateQuranPlayerNotification(
    surahName: string,
    sheikhName: string,
    isPlaying: boolean
  ): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      // مسح الإشعار القديم أولاً
      await this.dismissQuranPlayerNotification();
      
      // عرض الإشعار الجديد بنفس البيانات والحالة الجديدة
      await this.showQuranPlayerNotification(surahName, sheikhName, isPlaying);
    } catch (error) {
      console.log('خطأ في تحديث إشعار القرآن:', error);
    }
  }

  /**
   * إزالة إشعار مشغل القرآن
   * ✅ حذف نهائي عند إيقاف التطبيق
   */
  static async dismissQuranPlayerNotification(): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      const presented = await Notifications.getPresentedNotificationsAsync();
      const existing = presented.filter(n => n.request.content.data?.type === 'quran-player');

      for (const notification of existing) {
        await Notifications.dismissNotificationAsync(notification.request.identifier);
      }
      
      console.log('✅ تم حذف إشعار القرآن');
    } catch (error) {
      console.log('خطأ في إزالة إشعار القرآن:', error);
    }
  }

  /**
   * إنشاء فئة التفاعل لأزرار الإشعار
   */
  static async registerNotificationCategories(): Promise<void> {
    if (!this.isNotificationsAvailable()) return;
    if (Platform.OS === 'android') {
      // فئة مشغل القرآن مع أزرار التحكم
      await Notifications.setNotificationCategoryAsync('QURAN_PLAYER', [
        {
          identifier: 'PREVIOUS',
          buttonTitle: '⏮️ السابق',
          options: {
            opensAppToForeground: false,
          },
        },
        {
          identifier: 'PLAY_PAUSE',
          buttonTitle: '▶️ تشغيل',
          options: {
            opensAppToForeground: false,
          },
        },
        {
          identifier: 'NEXT',
          buttonTitle: '⏭️ التالي',
          options: {
            opensAppToForeground: false,
          },
        },
      ]);
    }
  }

  /**
   * إعداد مستمع لاستجابات الإشعارات
   * ✅ تصحيح منطق أزرار Play/Pause
   */
  static setupNotificationListeners(callback?: (action: string) => void): void {
    if (!this.isNotificationsAvailable()) return;

    Notifications.addNotificationResponseReceivedListener(response => {
      const actionIdentifier = response.actionIdentifier;
      const data = response.notification.request.content.data;

      if (data?.type === 'quran-player') {
        if (actionIdentifier === 'PLAY_PAUSE') {
          import('./audioManager').then(({ AudioManager }) => {
            // تحقق من وجود صوت قبل التبديل
            if (AudioManager.globalSound) {
              AudioManager.getSound()?.getStatusAsync().then((status: any) => {
                if (status?.isLoaded) {
                  // ✅ إذا كان يشغل، نوقف. إذا كان موقوف، نشغل
                  if (status.isPlaying) {
                    AudioManager.pause();
                  } else {
                    AudioManager.resume();
                  }
                  // تحديث الإشعار فوراً بالحالة الجديدة
                  NotificationManager.updateQuranPlayerNotification(
                    data.surahName || 'سورة',
                    data.sheikhName || 'القارئ',
                    !status.isPlaying // الحالة الجديدة بعد التبديل
                  );
                }
              });
            }
          });
        } else if (actionIdentifier === 'NEXT') {
          import('./audioManager').then(({ AudioManager }) => {
            if (AudioManager.onNext) AudioManager.onNext();
          });
        } else if (actionIdentifier === 'PREVIOUS') {
          import('./audioManager').then(({ AudioManager }) => {
            if (AudioManager.onPrev) AudioManager.onPrev();
          });
        }
      }

      if (callback) callback(actionIdentifier);
    });
  }

  // ============================================
  // جدولة الأذان
  // ============================================

  /**
   * تحويل وقت الصلاة إلى Date object
   */
  private static parsePrayerTime(timeString: string): Date {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  }

  /**
   * جدولة أذان اليوم بالكامل مع دعم 5 أوقات
   */
  static async scheduleAdhanNotifications(
    prayerTimes: PrayerTimes,
    cityName: string
  ): Promise<boolean> {
    if (!this.isNotificationsAvailable()) return false;

    try {
      await this.requestPermissions();
      await this.createNotificationChannels();

      // إلغاء الجدولة القديمة
      await this.cancelAllScheduledNotifications();

      const prayers = [
        { name: 'الفجر', time: prayerTimes.Fajr, icon: '🌅' },
        { name: 'الظهر', time: prayerTimes.Dhuhr, icon: '☀️' },
        { name: 'العصر', time: prayerTimes.Asr, icon: '🌤️' },
        { name: 'المغرب', time: prayerTimes.Maghrib, icon: '🌆' },
        { name: 'العشاء', time: prayerTimes.Isha, icon: '🌙' },
      ];

      const now = new Date();
      const scheduledIds: string[] = [];

      for (const prayer of prayers) {
        const prayerTime = this.parsePrayerTime(prayer.time);

        // نجدول بس اللي لسه ما جاش
        if (prayerTime > now) {
          const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
              title: `${prayer.icon} حان وقت أذان ${prayer.name}`,
              body: `🕌 ${cityName}  ·  ${prayer.time}`,
              data: {
                type: 'adhan',
                prayerName: prayer.name,
                prayerTime: prayer.time,
              },
              priority: Notifications.AndroidNotificationPriority.MAX,
              vibrate: [0, 500, 250, 500, 1000],
              sound: 'adhan.mp3',
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: prayerTime,
              channelId: 'adhan-channel',
            },
          });

          scheduledIds.push(notificationId);
          console.log(`✅ تم جدولة أذان ${prayer.name} في ${prayer.time}`);
        }
      }

      this.scheduledNotificationIds = scheduledIds;

      // وجدولة إشعارات الإقامة إذا كانت مفعلة
      if (this.settings.enableIqamah) {
        await this.scheduleIqamahNotifications(prayerTimes, cityName);
      }

      console.log('✅ تم جدولة جميع الأذان بنجاح');
      return true;
    } catch (error) {
      console.log('خطأ في جدولة الأذان:', error);
      return false;
    }
  }

  /**
   * إشعار فوري للأذان
   */
  static async showAdhanNotification(prayerName: string, cityName: string): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      await this.requestPermissions();

      const icons: Record<string, string> = {
        Fajr: '🌅',
        Dhuhr: '☀️',
        Asr: '🌤️',
        Maghrib: '🌆',
        Isha: '🌙',
      };

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${icons[prayerName] || '🕌'} حان وقت أذان ${this.getPrayerNameInArabic(prayerName)}`,
          body: `حي على الصلاة  ·  ${cityName}`,
          data: {
            type: 'adhan-now',
            prayerName,
          },
          priority: Notifications.AndroidNotificationPriority.MAX,
          vibrate: [0, 500, 250, 500, 1000],
          sound: 'adhan.mp3',
        },
        trigger: null,
      });
    } catch (error) {
      console.log('خطأ في عرض إشعار الأذان:', error);
    }
  }

  // ============================================
  // إشعارات الإقامة (بعد الأذان بـ 15 دقيقة)
  // ============================================

  /**
   * جدولة إشعارات الإقامة بعد كل أذان
   */
  static async scheduleIqamahNotifications(
    prayerTimes: PrayerTimes,
    cityName: string
  ): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      const prayers = [
        { name: 'الفجر', time: prayerTimes.Fajr },
        { name: 'الظهر', time: prayerTimes.Dhuhr },
        { name: 'العصر', time: prayerTimes.Asr },
        { name: 'المغرب', time: prayerTimes.Maghrib },
        { name: 'العشاء', time: prayerTimes.Isha },
      ];

      const now = new Date();
      const delayMs = this.settings.iqamahDelayMinutes * 60 * 1000; // تحويل للدقائق

      for (const prayer of prayers) {
        const prayerTime = this.parsePrayerTime(prayer.time);
        const iqamahTime = new Date(prayerTime.getTime() + delayMs);

        // نجدول بس إذا وقت الإقامة لسه ما جا
        if (iqamahTime > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `⏰ حان وقت إقامة ${prayer.name}`,
              body: `🕌${cityName}  ·  تم رفع الأذان قبل ${this.settings.iqamahDelayMinutes} دقيقة`,
              data: {
                type: 'iqamah',
                prayerName: prayer.name,
              },
              priority: Notifications.AndroidNotificationPriority.HIGH,
              vibrate: [0, 300, 200, 300],
              sound: 'adhan.mp3',
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: iqamahTime,
              channelId: 'adhan-channel',
            },
          });

          console.log(`✅ تم جدولة إقامة ${prayer.name} في ${iqamahTime.toLocaleTimeString()}`);
        }
      }
    } catch (error) {
      console.log('خطأ في جدولة إقامة الصلاة:', error);
    }
  }

  /**
   * إشعار فوري للإقامة
   */
  static async showIqamahNotification(prayerName: string, cityName: string): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      await this.requestPermissions();

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰ حان وقت إقامة ${this.getPrayerNameInArabic(prayerName)}`,
          body: `${cityName} - لا تفوتك الصلاة`,
          data: {
            type: 'iqamah-now',
            prayerName,
          },
          priority: Notifications.AndroidNotificationPriority.HIGH,
          vibrate: [0, 300, 200, 300],
        },
        trigger: null,
      });
    } catch (error) {
      console.log('خطأ في عرض إشعار الإقامة:', error);
    }
  }

  // ============================================
  // تذكيرات الصلاة على فترات
  // ============================================

  /**
   * بدء تذكيرات الصلاة الدورية
   */
  static startPrayerReminders(
    intervalMinutes: number = this.settings.reminderIntervalMinutes
  ): void {
    if (!this.isNotificationsAvailable()) return;

    if (this.reminderIntervalId) {
      clearInterval(this.reminderIntervalId);
    }

    this.settings.reminderIntervalMinutes = intervalMinutes;

    // تذكير كل فترة محددة
    this.reminderIntervalId = setInterval(async () => {
      await this.sendPrayerReminder();
    }, intervalMinutes * 60 * 1000);

    console.log(`✅ بدء تذكيرات الصلاة كل ${intervalMinutes} دقيقة`);
  }

  /**
   * إيقاف تذكيرات الصلاة
   */
  static stopPrayerReminders(): void {
    if (this.reminderIntervalId) {
      clearInterval(this.reminderIntervalId);
      this.reminderIntervalId = null;
      console.log('✅ تم إيقاف تذكيرات الصلاة');
    }
  }

  /**
   * إرسال تذكير صلي
   */
  static async sendPrayerReminder(): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      const prayers = [
        { name: 'الفجر', emoji: '🌅' },
        { name: 'الظهر', emoji: '☀️' },
        { name: 'العصر', emoji: '🌤️' },
        { name: 'المغرب', emoji: '🌆' },
        { name: 'العشاء', emoji: '🌙' },
      ];

      // اختيار ذكر عشوائي
      const adhkar = [
        'استغفر الله',
        'سبحان الله',
        'الحمد لله',
        'لا إله إلا الله',
        'الله أكبر',
      ];
      const randomDhikr = adhkar[Math.floor(Math.random() * adhkar.length)];

      // اختيار دعاء عشوائي
      const duas = [
        'اللهم تقبل صلاتنا',
        'يارب تقبل دعائي',
        'اللهم ارحمني',
      ];
      const randomDua = duas[Math.floor(Math.random() * duas.length)];

      const now = new Date();
      const currentHour = now.getHours();

      // تحديد أي صلاة نحن قريبين منها
      let nearbyPrayer = null;

      if (currentHour < 12) {
        nearbyPrayer = prayers[0]; // الفجر
      } else if (currentHour < 15) {
        nearbyPrayer = prayers[1]; // الظهر
      } else if (currentHour < 18) {
        nearbyPrayer = prayers[2]; // العصر
      } else if (currentHour < 20) {
        nearbyPrayer = prayers[3]; // المغرب
      } else {
        nearbyPrayer = prayers[4]; // العشاء
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰${nearbyPrayer?.emoji || '🕐'} تذكير بالصلاة`,
          body: `${randomDhikr} · ${randomDua}`,
          data: {
            type: 'prayer-reminder',
            prayerName: nearbyPrayer?.name,
          },
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          vibrate: [0, 200],
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.INTERVAL,
          repeats: false,
          seconds: 1,
          channelId: 'prayer-reminders',
        },
      });
    } catch (error) {
      console.log('خطأ في إرسال تذكير الصلاة:', error);
    }
  }

  // ============================================
  // إدارة الإعدادات
  // ============================================

  /**
   * تحديث الإعدادات
   */
  static updateSettings(newSettings: Partial<NotificationSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    console.log('✅ تم تحديث إعدادات الإشعارات:', this.settings);
  }

  /**
   * الحصول على الإعدادات الحالية
   */
  static getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  // ============================================
  // إدارة الجدولة العامة
  // ============================================

  /**
   * إلغاء جميع الإشعارات المجدولة
   */
  static async cancelAllScheduledNotifications(): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      this.scheduledNotificationIds = [];
      console.log('✅ تم إلغاء جميع الإشعارات المجدولة');
    } catch (error) {
      console.log('خطأ في إلغاء الإشعارات:', error);
    }
  }

  /**
   * إلغاء إشعار محدد
   */
  static async cancelNotification(notificationId: string): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      this.scheduledNotificationIds = this.scheduledNotificationIds.filter(
        id => id !== notificationId
      );
    } catch (error) {
      console.log('خطأ في إلغاء الإشعار:', error);
    }
  }

  /**
   * الحصول على الإشعارات المعروضة حالياً
   */
  static async getPresentedNotifications(): Promise<Notifications.Notification[]> {
    if (!this.isNotificationsAvailable()) return [];

    try {
      const presented = await Notifications.getPresentedNotificationsAsync();
      return presented.map(p => p.request.content);
    } catch (error) {
      console.log('خطأ في جلب الإشعارات المعروضة:', error);
      return [];
    }
  }

  // ============================================
  // وظائف مساعدة
  // ============================================

  /**
   * تحويل اسم الصلاة للإنجليزية للإنجليزية للعربية
   */
  private static getPrayerNameInArabic(name: string): string {
    const names: Record<string, string> = {
      Fajr: 'الفجر',
      Dhuhr: 'الظهر',
      Asr: 'العصر',
      Maghrib: 'المغرب',
      Isha: 'العشاء',
    };
    return names[name] || name;
  }

  /**
   * تهيئة كاملة للمشغل
   */
  static async initialize(): Promise<void> {
    if (!this.isNotificationsAvailable()) return;

    await this.requestPermissions();
    await this.createNotificationChannels();
    await this.registerNotificationCategories();
    this.setNotificationHandler();

    // تحميل الإعدادات المحفوظة
    try {
      const savedEnabled = await AsyncStorage.getItem('prayer_reminder_enabled');
      const savedInterval = await AsyncStorage.getItem('prayer_reminder_interval');

      if (savedEnabled === 'true') {
        this.settings.enablePrayerReminders = true;
        if (savedInterval) this.settings.reminderIntervalMinutes = parseInt(savedInterval);
        this.startPrayerReminders();
      }
    } catch (e) {
      console.log('Error loading notification settings:', e);
    }

    console.log('✅ تم تهيئة مدير الإشعارات بنجاح');
  }
}

// تصدير الأنواع للاستخدام في ملفات أخرى
export type { NotificationSettings, PrayerTimes };

