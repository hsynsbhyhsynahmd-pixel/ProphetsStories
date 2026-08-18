/**
 * 📝 أنواع وواجهات نظام الأذان والإقامة
 * تعريفات شاملة لجميع أنواع البيانات والواجهات المستخدمة
 */

/**
 * 🎵 واجهة إعدادات الأذان الرئيسية
 */
export interface AdhanConfig {
  /** معرف الشيخ/المؤذن المختار */
  sheikhId: string;

  /** أوقات الصلاة الخمس
   * @example
   * {
   *   Fajr: new Date(2024, 0, 1, 5, 30),
   *   Dhuhr: new Date(2024, 0, 1, 12, 0),
   *   Asr: new Date(2024, 0, 1, 15, 30),
   *   Maghrib: new Date(2024, 0, 1, 17, 45),
   *   Isha: new Date(2024, 0, 1, 19, 15)
   * }
   */
  adhanTimes: Record<string, Date>;

  /** تأخير الإقامة بالدقائق (افتراضي: 15) */
  iqamahDelayMinutes: number;

  /** هل الأذان التلقائي مفعّل؟ */
  isEnabled: boolean;

  /** اسم المدينة (للإشعارات) */
  cityName?: string;
}

/**
 * 🎤 واجهة بيانات الشيخ/المؤذن
 */
export interface SheikhData {
  /** معرف فريد للشيخ */
  id: string;

  /** اسم الشيخ الكامل */
  name: string;

  /** رابط ملف الأذان (MP3/WAV) */
  adhanUrl: string;

  /** رابط ملف الإقامة (MP3/WAV) - اختياري */
  iqamahUrl?: string;

  /** وصف أو لقب الشيخ */
  title?: string;

  /** اسم الأذان (مثل: أذان الحرم) */
  adhanName?: string;
}

/**
 * 🕌 واجهة أوقات الصلاة
 */
export interface PrayerTimesData {
  /** وقت الفجر */
  Fajr: Date;

  /** وقت الشروق */
  Sunrise?: Date;

  /** وقت الضحى */
  Duha?: Date;

  /** وقت الظهر */
  Dhuhr: Date;

  /** وقت العصر */
  Asr: Date;

  /** وقت المغرب */
  Maghrib: Date;

  /** وقت العشاء */
  Isha: Date;

  /** وقت الإمساك (للصيام) */
  Imsak?: Date;
}

/**
 * 📍 واجهة بيانات الموقع الجغرافي
 */
export interface LocationData {
  /** خط العرض */
  latitude: number;

  /** خط الطول */
  longitude: number;

  /** اسم المدينة */
  city: string;

  /** اسم الدولة */
  country?: string;

  /** المنطقة/المحافظة */
  region?: string;
}

/**
 * 🔔 واجهة بيانات الإشعار
 */
export interface AdhanNotification {
  /** نوع الإشعار */
  type: 'adhan' | 'iqamah' | 'reminder';

  /** اسم الصلاة */
  prayerName: string;

  /** معرف الشيخ */
  sheikhId: string;

  /** الطابع الزمني */
  timestamp: number;

  /** هل تم عرضه بالفعل */
  isShown: boolean;
}

/**
 * 🎯 واجهة حالة النظام
 */
export interface AdhanSystemStatus {
  /** هل الأذان يشغل الآن؟ */
  isAdhanPlaying: boolean;

  /** هل الإقامة تشغل الآن؟ */
  isIqamahPlaying: boolean;

  /** الإعدادات الحالية */
  currentConfig: AdhanConfig | null;

  /** آخر أذان تشغيل */
  lastPlayedAdhan?: string;

  /** الوقت الحالي */
  currentTime: Date;

  /** حالة الأذان العام */
  isEnabled: boolean;
}

/**
 * 📊 واجهة إحصائيات الاستخدام
 */
export interface AdhanUsageStats {
  /** عدد مرات تشغيل الأذان اليوم */
  adhanPlayedToday: number;

  /** عدد مرات تشغيل الإقامة اليوم */
  iqamahPlayedToday: number;

  /** إجمالي مرات تشغيل الأذان */
  totalAdhanPlayed: number;

  /** إجمالي مرات تشغيل الإقامة */
  totalIqamahPlayed: number;

  /** الشيخ الأكثر استخداماً */
  mostUsedSheikh: string;

  /** تاريخ آخر تحديث */
  lastUpdated: number;
}

/**
 * 🎬 واجهة أحداث النظام
 */
export interface AdhanEvent {
  /** نوع الحدث */
  type: 'play' | 'stop' | 'schedule' | 'reschedule' | 'error';

  /** الوصف */
  description: string;

  /** البيانات الإضافية */
  data?: Record<string, any>;

  /** الطابع الزمني */
  timestamp: number;

  /** هل حدث خطأ؟ */
  hasError?: boolean;

  /** رسالة الخطأ إن وجدت */
  error?: string;
}

/**
 * ⚙️ واجهة الإعدادات المتقدمة
 */
export interface AdvancedAdhanSettings {
  /** تفعيل/تعطيل الأذان التلقائي */
  enableAutoAdhan: boolean;

  /** تفعيل/تعطيل الإقامة التلقائية */
  enableAutoIqamah: boolean;

  /** تفعيل/تعطيل الإشعارات */
  enableNotifications: boolean;

  /** تفعيل/تعطيل الاهتزاز */
  enableVibration: boolean;

  /** مستوى الصوت (0.0 - 1.0) */
  volume: number;

  /** تأخير الإقامة بالدقائق */
  iqamahDelayMinutes: number;

  /** تفعيل/تعطيل تذكيرات الصلاة */
  enableReminders: boolean;

  /** فترة التذكيرات بالدقائق */
  reminderIntervalMinutes: number;

  /** تفعيل/تعطيل السجلات (logging) */
  enableLogging: boolean;

  /** حفظ الإحصائيات */
  saveStatistics: boolean;
}

/**
 * 🔐 واجهة البيانات المحفوظة في AsyncStorage
 */
export interface SavedAdhanData {
  /** الإعدادات الحفوظة */
  config: AdhanConfig;

  /** الإعدادات المتقدمة */
  advancedSettings: AdvancedAdhanSettings;

  /** الشيخ المختار الحالي */
  selectedSheikhId: string;

  /** الإحصائيات */
  statistics: AdhanUsageStats;

  /** سجل الأحداث */
  eventLog: AdhanEvent[];

  /** تاريخ آخر تحديث */
  lastUpdated: number;

  /** إصدار البيانات */
  version: number;
}

/**
 * 🎤 قائمة أنواع الأصوات المدعومة
 */
export type AudioType = 'adhan' | 'iqamah' | 'reminder';

/**
 * 🕐 أنواع أسماء الصلوات
 */
export type PrayerName = 'الفجر' | 'الظهر' | 'العصر' | 'المغرب' | 'العشاء';

/**
 * 🔔 أنواع الإشعارات
 */
export type NotificationType =
  | 'adhan'
  | 'iqamah'
  | 'reminder'
  | 'settings-changed';

/**
 * 🎯 أنواع أحداث النظام
 */
export type AdhanEventType =
  | 'play'
  | 'stop'
  | 'schedule'
  | 'reschedule'
  | 'config-update'
  | 'error'
  | 'permission-denied';

/**
 * ✅ نتائج العمليات
 */
export interface OperationResult {
  /** هل نجحت العملية؟ */
  success: boolean;

  /** رسالة النجاح أو الخطأ */
  message: string;

  /** البيانات المرجعة (إن وجدت) */
  data?: any;

  /** كود الخطأ (إن وجد) */
  errorCode?: string;

  /** الطابع الزمني */
  timestamp: number;
}

/**
 * 📞 واجهة دالة rCallback
 */
export interface AdhanCallback {
  onAdhanPlay?: (prayerName: string) => void;
  onAdhanStop?: () => void;
  onIqamahPlay?: (prayerName: string) => void;
  onIqamahStop?: () => void;
  onScheduleComplete?: (config: AdhanConfig) => void;
  onError?: (error: Error) => void;
}

/**
 * 🗂️ واجهة قائمة المشايخ
 */
export interface SheikhLibrary {
  /** قائمة المشايخ */
  sheikhs: SheikhData[];

  /** المشيخ المختار حالياً */
  selectedId: string;

  /** تاريخ آخر تحديث */
  lastUpdated: number;

  /** عدد المشايخ */
  totalCount: number;
}

/**
 * 📈 واجهة السجل التاريخي
 */
export interface AdhanHistory {
  /** معرف فريد للسجل */
  id: string;

  /** نوع الحدث */
  eventType: AdhanEventType;

  /** اسم الصلاة */
  prayerName?: string;

  /** معرف الشيخ */
  sheikhId?: string;

  /** الطابع الزمني */
  timestamp: number;

  /** المدة (للتشغيل) */
  duration?: number;

  /** ملاحظات إضافية */
  notes?: string;
}

/**
 * 🔐 واجهة الخطأ
 */
export class AdhanError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'AdhanError';
  }
}

/**
 * 📦 أنواع التصدير المشتركة
 */
export type {
  AdhanConfig,
  SheikhData,
  PrayerTimesData,
  LocationData,
  AdhanNotification,
  AdhanSystemStatus,
  AdhanUsageStats,
  AdhanEvent,
  AdvancedAdhanSettings,
  SavedAdhanData,
  OperationResult,
  AdhanCallback,
  SheikhLibrary,
  AdhanHistory,
};

/**
 * 🎯 ثوابت النظام
 */
export const ADHAN_CONSTANTS = {
  // التأخيرات الافتراضية
  DEFAULT_IQAMAH_DELAY: 15,

  // معرفات المشايخ الافتراضية
  DEFAULT_SHEIKH_ID: '1',

  // المدة الافتراضية للأذان (دقائق)
  ADHAN_TYPICAL_DURATION: 5,

  // حجم التخزين
  STORAGE_KEY_CONFIG: 'adhan_config',
  STORAGE_KEY_STATS: 'adhan_stats',
  STORAGE_KEY_HISTORY: 'adhan_history',

  // أولويات الإشعارات
  NOTIFICATION_PRIORITY: {
    ADHAN: 'MAX',
    IQAMAH: 'HIGH',
    REMINDER: 'DEFAULT',
  },

  // أنماط الاهتزاز
  VIBRATION_PATTERNS: {
    ADHAN: [0, 500, 250, 500, 1000],
    IQAMAH: [0, 300, 200, 300],
    REMINDER: [0, 200],
  },
};

/**
 * 🎨 رموز Unicode للواجهة
 */
export const ADHAN_EMOJIS = {
  MOSQUE: '🕌',
  BELL: '🔔',
  VOLUME: '🔊',
  STOP: '⏹️',
  PLAY: '▶️',
  PAUSE: '⏸️',
  ALARM: '⏰',
  CHECK: '✅',
  ERROR: '❌',
  WARNING: '⚠️',
  SUNRISE: '🌅',
  SUN: '☀️',
  SUNSET: '🌆',
  MOON: '🌙',
};
