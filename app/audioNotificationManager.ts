// app/audioNotificationManager.ts - مدير الإشعارات الصوتية المتقدمة
// يدير إشعارات التشغيل الصوتي لجميع أنواع المحتوى الصوتي

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * أنواع المحتوى الصوتي المدعومة
 */
type AudioType = 'quran' | 'khutbah' | 'ruqyah' | 'stories' | 'audio';

/**
 * بيانات الإشعار الصوتي
 */
interface AudioNotificationData {
  /** نوع المحتوى الصوتي */
  audioType: AudioType;
  /** عنوان المحتوى (اسم السورة، الخطبة، إلخ) */
  title: string;
  /** اسم القارئ أو الشيخ */
  sheikh: string;
  /** حالة التشغيل */
  isPlaying: boolean;
  /** الفهرس الحالي في قائمة التشغيل */
  currentIndex: number;
  /** عدد العناصر الكلي */
  totalItems: number;
}

/**
 * استدعاءات الأزرار التفاعلية
 */
interface AudioCallbacks {
  /** يُستدعى عند الضغط على زر التالي */
  onNext?: () => void;
  /** يُستدعى عند الضغط على زر السابق */
  onPrevious?: () => void;
  /** يُستدعى عند الضغط على زر التشغيل/الإيقاف */
  onTogglePlayPause?: () => void;
  /** يُستدعى عند الضغط على زر الحذف */
  onDismiss?: () => void;
}

/**
 * فئة إدارة إشعارات التشغيل الصوتي
 * توفر واجهة متكاملة لعرض وإدارة إشعارات التشغيل الصوتي
 */
export class AudioNotificationManager {
  /** معرّف الإشعار الصوتي الفريد */
  private static readonly NOTIFICATION_ID = 'audio-player-notification';
  
  /** معرّف قناة الإشعار للأندرويد */
  private static readonly CHANNEL_ID = 'audio-player-channel';
  
  /** معرّف فئة التفاعل للإشعار */
  private static readonly CATEGORY_ID = 'AUDIO_PLAYER';
  
  /** تخزين البيانات الحالية للإشعار */
  private static currentData: AudioNotificationData | null = null;
  
  /** تخزين callbacks التفاعل */
  private static callbacks: AudioCallbacks = {};
  
  /** معرّف الإشعار الفعلي المُرجع من النظام */
  private static notificationIdentifier: string | null = null;

  /**
   * إعداد قنوات الإشعارات للأندرويد
   * يجب استدعاؤها مرة واحدة عند بدء التطبيق
   * 
   * @returns وعد بإكمال إعداد القنوات
   */
  static async setupNotificationChannels(): Promise<void> {
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync(this.CHANNEL_ID, {
          name: 'مشغل الصوت',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#11998e',
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
          bypassDnd: false,
          showBadge: false,
        });

        console.log('✅ تم إعداد قناة إشعارات التشغيل الصوتي');
      } catch (error) {
        console.log('خطأ في إعداد القنوات:', error);
      }
    }
  }

  /**
   * إنشاء فئات التفاعل للإشعار (الأزرار)
   * يجب استدعاؤها مرة واحدة عند بدء التطبيق
   * 
   * @returns وعد بإكمال تسجيل الفئات
   */
  static async registerNotificationCategories(): Promise<void> {
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationCategoryAsync(this.CATEGORY_ID, [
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
          {
            identifier: 'DISMISS',
            buttonTitle: '✕ حذف',
            options: {
              opensAppToForeground: false,
              isDestructive: true,
            },
          },
        ]);

        console.log('✅ تم تسجيل فئات التفاعل للإشعارات');
      } catch (error) {
        console.log('خطأ في تسجيل فئات التفاعل:', error);
      }
    }
  }

  /**
   * تحديد رمز/أيقونة المحتوى الصوتي بناءً على النوع
   * 
   * @param audioType - نوع المحتوى الصوتي
   * @returns الرمز التعبيري المناسب
   */
  private static getAudioTypeIcon(audioType: AudioType): string {
    const icons: Record<AudioType, string> = {
      quran: '📖',
      khutbah: '🕌',
      ruqyah: '🤲',
      stories: '📚',
      audio: '🎧',
    };
    return icons[audioType];
  }

  /**
   * الحصول على اسم نوع المحتوى الصوتي بالعربية
   * 
   * @param audioType - نوع المحتوى الصوتي
   * @returns اسم النوع بالعربية
   */
  private static getAudioTypeName(audioType: AudioType): string {
    const names: Record<AudioType, string> = {
      quran: 'القرآن الكريم',
      khutbah: 'خطبة',
      ruqyah: 'رقية',
      stories: 'قصص',
      audio: 'صوت',
    };
    return names[audioType];
  }

  /**
   * عرض إشعار التشغيل الصوتي
   * يعرض إشعاراً lipsticky مع أزرار تحكم تفاعلية
   * 
   * @param data - بيانات الإشعار الصوتي
   * @returns وعد بإكمال عرض الإشعار
   * 
   * @example
   * ```typescript
   * await AudioNotificationManager.showAudioNotification({
   *   audioType: 'quran',
   *   title: 'سورة البقرة',
   *   sheikh: 'عبد الباسط عبد الصمد',
   *   isPlaying: true,
   *   currentIndex: 5,
   *   totalItems: 114
   * });
   * ```
   */
  static async showAudioNotification(data: AudioNotificationData): Promise<void> {
    try {
      // التحقق من الصلاحيات
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        const { status: newStatus } = await Notifications.requestPermissionsAsync();
        if (newStatus !== 'granted') {
          console.log('⚠️ صلاحيات الإشعارات غير ممنوحة');
          return;
        }
      }

      // إعداد القنوات والفئات
      await this.setupNotificationChannels();
      await this.registerNotificationCategories();

      // تخزين البيانات الحالية
      this.currentData = data;

      // تحديد نص الحالة والزر
      const playPauseIcon = data.isPlaying ? '⏸️' : '▶️';
      const statusText = data.isPlaying ? 'يشغل' : 'موقوف';
      const icon = this.getAudioTypeIcon(data.audioType);
      const typeName = this.getAudioTypeName(data.audioType);

      // بناء محتوى الإشعار
      const notificationContent: Notifications.NotificationContentInput = {
        title: `${icon} يقين الإيمان`,
        body: `${playPauseIcon} ${statusText} · ${data.title}`,
        subtitle: `${typeName} • ${data.sheikh}`,
        data: {
          type: 'audio-player',
          audioType: data.audioType,
          title: data.title,
          sheikh: data.sheikh,
          isPlaying: data.isPlaying,
          currentIndex: data.currentIndex,
          totalItems: data.totalItems,
        },
        // الإشعار البطاقة (يبقى معروضاً)
        sticky: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        categoryIdentifier: Platform.OS === 'android' ? this.CATEGORY_ID : undefined,
        vibrate: [0, 250, 250, 250],
        // لون أخضر يطابق التطبيق
        color: '#11998e',
        mutableContent: true,
        autoDismiss: false,
      };

      // حذف الإشعار السابق إذا كان موجوداً
      const presented = await Notifications.getPresentedNotificationsAsync();
      const existing = presented.filter(n => n.request.content.data?.type === 'audio-player');
      
      for (const notification of existing) {
        try {
          await Notifications.dismissNotificationAsync(notification.request.identifier);
        } catch (e) {
          // تجاهل أخطاء الحذف
        }
      }

      // عرض الإشعار الجديد
      this.notificationIdentifier = await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: null, // عرض فوري
      });

      console.log(`✅ تم عرض إشعار التشغيل الصوتي: ${data.title} - ${data.sheikh} (${statusText})`);
    } catch (error) {
      console.log('❌ خطأ في عرض إشعار التشغيل الصوتي:', error);
    }
  }

  /**
   * تحديث إشعار التشغيل الصوتي
   * يُستخدم لتحديث الحالة أو المحتوى الإشعار المعروض
   * 
   * @param data - بيانات الإشعار الجديدة
   * @returns وعد بإكمال التحديث
   * 
   * @example
   * ```typescript
   * // تحديث حالة التشغيل من يشغل إلى موقوف
   * await AudioNotificationManager.updateAudioNotification({
   *   ...previousData,
   *   isPlaying: false
   * });
   * ```
   */
  static async updateAudioNotification(data: AudioNotificationData): Promise<void> {
    try {
      // إذا كانت البيانات نفسها، لا تحديث ضروري
      if (this.currentData && 
          this.currentData.isPlaying === data.isPlaying &&
          this.currentData.title === data.title &&
          this.currentData.sheikh === data.sheikh) {
        return;
      }

      // حذف الإشعار القديم
      await this.dismissAudioNotification();
      
      // عرض الإشعار الجديد بالبيانات المحدثة
      await this.showAudioNotification(data);

      console.log('✅ تم تحديث إشعار التشغيل الصوتي');
    } catch (error) {
      console.log('❌ خطأ في تحديث الإشعار:', error);
    }
  }

  /**
   * حذف إشعار التشغيل الصوتي
   * يزيل الإشعار المعروض تماماً من لوحة الإشعارات
   * 
   * @returns وعد بإكمال الحذف
   * 
   * @example
   * ```typescript
   * // عند إيقاف التطبيق أو إنهاء التشغيل
   * await AudioNotificationManager.dismissAudioNotification();
   * ```
   */
  static async dismissAudioNotification(): Promise<void> {
    try {
      if (this.notificationIdentifier) {
        try {
          await Notifications.dismissNotificationAsync(this.notificationIdentifier);
        } catch (e) {
          // تجاهل إذا كان الإشعار غير موجود
        }
        this.notificationIdentifier = null;
      }

      // البحث عن أي إشعارات متبقية من نفس النوع
      const presented = await Notifications.getPresentedNotificationsAsync();
      const existing = presented.filter(n => n.request.content.data?.type === 'audio-player');
      
      for (const notification of existing) {
        try {
          await Notifications.dismissNotificationAsync(notification.request.identifier);
        } catch (e) {
          // تجاهل
        }
      }

      this.currentData = null;
      console.log('✅ تم حذف إشعار التشغيل الصوتي');
    } catch (error) {
      console.log('❌ خطأ في حذف الإشعار:', error);
    }
  }

  /**
   * إعداد مستمعي الإشعارات (الأزرار التفاعلية)
   * يجب استدعاؤها عند بدء التطبيق لتفعيل الأزرار
   * 
   * @param callbacks - كائن يحتوي على الدوال المراد استدعاؤها عند الضغط على الأزرار
   * @returns دالة لإلغاء الاستماع
   * 
   * @example
   * ```typescript
   * const unsubscribe = AudioNotificationManager.setupAudioNotificationListeners({
   *   onNext: () => {
   *     console.log('زر التالي تم الضغط عليه');
   *     playNextItem();
   *   },
   *   onPrevious: () => {
   *     console.log('زر السابق تم الضغط عليه');
   *     playPreviousItem();
   *   },
   *   onTogglePlayPause: () => {
   *     console.log('زر التشغيل/الإيقاف تم الضغط عليه');
   *     togglePlayback();
   *   },
   *   onDismiss: () => {
   *     console.log('تم غلق الإشعار');
   *     stopAudio();
   *   }
   * });
   * 
   * // لإلغاء الاستماع لاحقاً:
   * // unsubscribe();
   * ```
   */
  static setupAudioNotificationListeners(callbacks: AudioCallbacks): () => void {
    // تخزين callbacks للاستخدام لاحقاً
    this.callbacks = callbacks;

    // إعداد مستمع الاستجابات للإشعارات
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const actionIdentifier = response.actionIdentifier;
      const data = response.notification.request.content.data;

      // التحقق من أن الإشعار من نوع الصوت
      if (data?.type === 'audio-player') {
        console.log(`🎯 تم الضغط على الزر: ${actionIdentifier}`);

        // التعامل مع كل زر
        switch (actionIdentifier) {
          case 'NEXT':
            if (this.callbacks.onNext) {
              this.callbacks.onNext();
            }
            break;

          case 'PREVIOUS':
            if (this.callbacks.onPrevious) {
              this.callbacks.onPrevious();
            }
            break;

          case 'PLAY_PAUSE':
            if (this.callbacks.onTogglePlayPause) {
              this.callbacks.onTogglePlayPause();
            }
            break;

          case 'DISMISS':
            if (this.callbacks.onDismiss) {
              this.callbacks.onDismiss();
            }
            break;

          default:
            console.log(`⚠️ زر غير معروف: ${actionIdentifier}`);
        }
      }
    });

    // إرجاع دالة لإلغاء الاستماع
    return () => {
      responseListener.remove();
      console.log('✅ تم إلغاء مستمع الإشعارات');
    };
  }

  /**
   * الحصول على بيانات الإشعار الحالية
   * 
   * @returns بيانات الإشعار الحالية أو null إذا لم يكن هناك إشعار
   */
  static getCurrentNotificationData(): AudioNotificationData | null {
    return this.currentData;
  }

  /**
   * التحقق مما إذا كان الإشعار الصوتي معروضاً حالياً
   * 
   * @returns true إذا كان الإشعار معروضاً
   */
  static isNotificationDisplayed(): boolean {
    return this.currentData !== null && this.notificationIdentifier !== null;
  }

  /**
   * إعادة تعيين جميع البيانات والمستمعين
   * يُستخدم عند غلق التطبيق أو إعادة تشغيله
   * 
   * @returns وعد بإكمال إعادة التعيين
   */
  static async reset(): Promise<void> {
    try {
      await this.dismissAudioNotification();
      this.currentData = null;
      this.callbacks = {};
      this.notificationIdentifier = null;
      console.log('✅ تم إعادة تعيين مدير الإشعارات الصوتية');
    } catch (error) {
      console.log('❌ خطأ في إعادة التعيين:', error);
    }
  }
}

// تصدير الأنواع للاستخدام في ملفات أخرى
export type { AudioNotificationData, AudioCallbacks, AudioType };
