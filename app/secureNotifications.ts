/**
 * نظام الإشعارات الآمن والمنظم
 * إدارة شاملة للإشعارات بدون تطفل
 */

import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * أنواع الإشعارات المسموحة
 */
export enum NotificationType {
  PRAYER_TIME = 'prayer_time',
  AZKAR_REMINDER = 'azkar_reminder',
  QURAN_BOOKMARK = 'quran_bookmark',
  HADITH_UPDATE = 'hadith_update',
  GENERAL_ISLAMIC = 'general_islamic',
  MOTIVATIONAL = 'motivational',
  IMPORTANT = 'important',
}

/**
 * إعدادات الإشعارات
 */
interface NotificationSettings {
  enabled: boolean;
  prayerTimes: boolean;
  azkarReminders: boolean;
  updates: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  doNotDisturbStart: string; // HH:mm
  doNotDisturbEnd: string;   // HH:mm
  quietHours: boolean;
}

/**
 * مدير الإشعارات الآمن
 */
export class SecureNotificationManager {
  private static readonly SETTINGS_KEY = 'notification_settings';
  private static readonly NOTIFICATION_HISTORY = 'notification_history';

  /**
   * تهيئة نظام الإشعارات
   */
  static async initialize(): Promise<void> {
    try {
      // تحديد معالج الإشعارات
      Notifications.setNotificationHandler({
        handleNotification: async (notification) => {
          console.log('🔔 إشعار جديد:', notification);
          
          // التحقق من إعدادات عدم الإزعاج
          const isInQuietHours = await this.isInQuietHours();
          
          return {
            shouldShowAlert: !isInQuietHours,
            shouldPlaySound: !isInQuietHours,
            shouldSetBadge: true,
          };
        },
      });

      // إنشاء قنوات الإشعارات (Android)
      await this.createNotificationChannels();

      console.log('✅ تم تهيئة نظام الإشعارات');
    } catch (error) {
      console.error('❌ خطأ في تهيئة الإشعارات:', error);
    }
  }

  /**
   * إنشاء قنوات الإشعارات
   */
  private static async createNotificationChannels(): Promise<void> {
    try {
      await Notifications.setNotificationChannelAsync('prayer-reminders', {
        name: 'تنبيهات مواقيت الصلاة',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#D4AF37',
        sound: 'notification_prayer.wav',
      });

      await Notifications.setNotificationChannelAsync('azkar-reminders', {
        name: 'تنبيهات الأذكار',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 200],
        lightColor: '#1A8B5C',
      });

      await Notifications.setNotificationChannelAsync('general-updates', {
        name: 'التحديثات العامة',
        importance: Notifications.AndroidImportance.LOW,
        lightColor: '#2C3E50',
      });

      console.log('✅ تم إنشاء قنوات الإشعارات');
    } catch (error) {
      console.error('❌ خطأ في إنشاء قنوات الإشعارات:', error);
    }
  }

  /**
   * الحصول على إعدادات الإشعارات
   */
  static async getSettings(): Promise<NotificationSettings> {
    try {
      const settings = await AsyncStorage.getItem(this.SETTINGS_KEY);
      
      if (settings) {
        return JSON.parse(settings);
      }

      // الإعدادات الافتراضية
      const defaultSettings: NotificationSettings = {
        enabled: true,
        prayerTimes: true,
        azkarReminders: true,
        updates: false,
        soundEnabled: true,
        vibrationEnabled: true,
        doNotDisturbStart: '23:00',
        doNotDisturbEnd: '06:00',
        quietHours: false,
      };

      await this.saveSettings(defaultSettings);
      return defaultSettings;
    } catch (error) {
      console.error('❌ خطأ في الحصول على الإعدادات:', error);
      return {} as NotificationSettings;
    }
  }

  /**
   * حفظ إعدادات الإشعارات
   */
  static async saveSettings(settings: Partial<NotificationSettings>): Promise<void> {
    try {
      const currentSettings = await this.getSettings();
      const updatedSettings = { ...currentSettings, ...settings };

      await AsyncStorage.setItem(
        this.SETTINGS_KEY,
        JSON.stringify(updatedSettings)
      );

      console.log('✅ تم حفظ إعدادات الإشعارات');
    } catch (error) {
      console.error('❌ خطأ في حفظ الإعدادات:', error);
    }
  }

  /**
   * جدولة إشعار
   */
  static async scheduleNotification(
    title: string,
    body: string,
    type: NotificationType,
    trigger: Notifications.NotificationTrigger,
    data: any = {}
  ): Promise<string | null> {
    try {
      const settings = await this.getSettings();

      // التحقق من تفعيل الإشعارات
      if (!settings.enabled) {
        console.warn('⚠️ الإشعارات معطلة');
        return null;
      }

      // التحقق من تفعيل نوع الإشعار
      if (!this.isNotificationTypeEnabled(type, settings)) {
        console.warn('⚠️ نوع الإشعار معطل:', type);
        return null;
      }

      // إرسال الإشعار
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            type,
            ...data,
          },
          sound: settings.soundEnabled ? 'default' : null,
          vibrate: settings.vibrationEnabled ? [0, 250, 250, 250] : undefined,
        },
        trigger,
      });

      // حفظ في السجل
      await this.logNotification({
        id: notificationId,
        title,
        body,
        type,
        timestamp: new Date(),
      });

      console.log('✅ تم جدولة الإشعار:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('❌ خطأ في جدولة الإشعار:', error);
      return null;
    }
  }

  /**
   * إرسال إشعار فوري
   */
  static async sendNotification(
    title: string,
    body: string,
    type: NotificationType
  ): Promise<void> {
    try {
      const settings = await this.getSettings();

      if (!settings.enabled) {
        console.warn('⚠️ الإشعارات معطلة');
        return;
      }

      await Notifications.presentNotificationAsync({
        title,
        body,
        data: { type },
        sound: settings.soundEnabled ? 'default' : null,
        vibrate: settings.vibrationEnabled ? [0, 250, 250, 250] : undefined,
      });

      console.log('✅ تم إرسال الإشعار');
    } catch (error) {
      console.error('❌ خطأ في إرسال الإشعار:', error);
    }
  }

  /**
   * التحقق من ساعات عدم الإزعاج
   */
  private static async isInQuietHours(): Promise<boolean> {
    try {
      const settings = await this.getSettings();

      if (!settings.quietHours) {
        return false;
      }

      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const [startH, startM] = settings.doNotDisturbStart.split(':').map(Number);
      const [endH, endM] = settings.doNotDisturbEnd.split(':').map(Number);
      const [nowH, nowM] = currentTime.split(':').map(Number);

      const startTime = startH * 60 + startM;
      const endTime = endH * 60 + endM;
      const nowTime = nowH * 60 + nowM;

      if (startTime < endTime) {
        return nowTime >= startTime && nowTime < endTime;
      } else {
        return nowTime >= startTime || nowTime < endTime;
      }
    } catch (error) {
      console.error('❌ خطأ في التحقق من ساعات عدم الإزعاج:', error);
      return false;
    }
  }

  /**
   * التحقق من تفعيل نوع الإشعار
   */
  private static isNotificationTypeEnabled(
    type: NotificationType,
    settings: NotificationSettings
  ): boolean {
    switch (type) {
      case NotificationType.PRAYER_TIME:
        return settings.prayerTimes;
      case NotificationType.AZKAR_REMINDER:
        return settings.azkarReminders;
      case NotificationType.HADITH_UPDATE:
      case NotificationType.QURAN_BOOKMARK:
        return settings.updates;
      default:
        return true;
    }
  }

  /**
   * حفظ الإشعار في السجل
   */
  private static async logNotification(notification: any): Promise<void> {
    try {
      const historyStr = await AsyncStorage.getItem(this.NOTIFICATION_HISTORY);
      const history = historyStr ? JSON.parse(historyStr) : [];

      history.push(notification);

      // الاحتفاظ بـ 100 إشعار فقط
      const limitedHistory = history.slice(-100);

      await AsyncStorage.setItem(
        this.NOTIFICATION_HISTORY,
        JSON.stringify(limitedHistory)
      );
    } catch (error) {
      console.error('❌ خطأ في حفظ الإشعار:', error);
    }
  }

  /**
   * الحصول على سجل الإشعارات
   */
  static async getNotificationHistory(): Promise<any[]> {
    try {
      const historyStr = await AsyncStorage.getItem(this.NOTIFICATION_HISTORY);
      return historyStr ? JSON.parse(historyStr) : [];
    } catch (error) {
      console.error('❌ خطأ في الحصول على السجل:', error);
      return [];
    }
  }

  /**
   * حذف جميع الإشعارات المجدولة
   */
  static async clearAllScheduled(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('✅ تم حذف جميع الإشعارات المجدولة');
    } catch (error) {
      console.error('❌ خطأ في حذف الإشعارات:', error);
    }
  }

  /**
   * إلغاء إشعار معين
   */
  static async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log('✅ تم إلغاء الإشعار:', notificationId);
    } catch (error) {
      console.error('❌ خطأ في إلغاء الإشعار:', error);
    }
  }
}

/**
 * تصدير الدوال الأساسية
 */
export const initNotifications = () => SecureNotificationManager.initialize();
export const scheduleNotification = (
  title: string,
  body: string,
  type: NotificationType,
  trigger: Notifications.NotificationTrigger
) => SecureNotificationManager.scheduleNotification(title, body, type, trigger);
export const sendNotification = (title: string, body: string, type: NotificationType) =>
  SecureNotificationManager.sendNotification(title, body, type);
