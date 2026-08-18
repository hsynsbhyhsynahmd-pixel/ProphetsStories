/**
 * طبقة حماية الصوت المتقدمة
 * تتحكم في تشغيل الأصوات ومنع التداخل بين الأقسام المختلفة
 */

/**
 * واجهة حالة تشغيل الصوت
 */
interface AudioPlayingState {
  /** معرّف القسم الذي يشغل الصوت حالياً */
  sectionId: string | null;
  /** وقت بدء التشغيل */
  startTime: number | null;
  /** هل الصوت مغلق؟ */
  isLocked: boolean;
}

/**
 * واجهة معلومات الموارد الصوتية
 */
interface AudioResources {
  /** ذاكرة الوصول العشوائي المتاحة (بالميجابايت) */
  availableMemory: number;
  /** عدد الأصوات المسموحة بتشغيلها معاً */
  maxConcurrentAudios: number;
  /** الحد الأدنى للذاكرة المطلوبة (بالميجابايت) */
  minRequiredMemory: number;
}

/**
 * فئة مدير حماية الصوت
 * تدير تشغيل الأصوات والتحقق من الموارد ومنع التداخل
 */
export class AudioProtectionManager {
  /** حالة تشغيل الصوت الحالية */
  private playingState: AudioPlayingState;
  
  /** معلومات الموارد المتاحة */
  private resources: AudioResources;
  
  /** قائمة بمعرّفات الأقسام المقفولة */
  private lockedSections: Set<string>;
  
  /** قائمة بمعرّفات الأقسام المسموح لها بالتشغيل */
  private allowedSections: Set<string>;
  
  /** دالة callback تُستدعى عند توقف الصوت */
  private onAudioStop: (() => void) | null;
  
  /** دالة callback تُستدعى عند بدء تشغيل صوت جديد */
  private onAudioStart: ((sectionId: string) => void) | null;

  /**
   * منشئ فئة مدير حماية الصوت
   * @param maxConcurrentAudios الحد الأقصى للأصوات المتزامنة (الافتراضي: 1)
   * @param minRequiredMemory الحد الأدنى للذاكرة المطلوبة بالميجابايت (الافتراضي: 10)
   */
  constructor(
    maxConcurrentAudios: number = 1,
    minRequiredMemory: number = 10
  ) {
    this.playingState = {
      sectionId: null,
      startTime: null,
      isLocked: false,
    };

    this.resources = {
      availableMemory: 512, // قيمة افتراضية
      maxConcurrentAudios: maxConcurrentAudios,
      minRequiredMemory: minRequiredMemory,
    };

    this.lockedSections = new Set();
    this.allowedSections = new Set();
    this.onAudioStop = null;
    this.onAudioStart = null;
  }

  /**
   * التحقق من وجود صوت يشغل الآن
   * @returns true إذا كان هناك صوت قيد التشغيل
   */
  public isAudioPlaying(): boolean {
    return this.playingState.sectionId !== null;
  }

  /**
   * إيقاف جميع الأصوات المشغلة حالياً
   * يُستدعى هذا عند الحاجة لإيقاف التشغيل الفوري
   */
  public stopAllAudio(): void {
    if (this.isAudioPlaying()) {
      const previousSection = this.playingState.sectionId;
      
      // مسح حالة التشغيل
      this.playingState = {
        sectionId: null,
        startTime: null,
        isLocked: false,
      };

      // استدعاء callback الإيقاف إن وجد
      if (this.onAudioStop) {
        this.onAudioStop();
      }
    }
  }

  /**
   * التحقق من إمكانية تشغيل صوت جديد
   * يتحقق من الموارد المتاحة والقفل والأقسام المسموح لها
   * @param sectionId معرّف القسم الذي يريد تشغيل الصوت
   * @returns true إذا كان التشغيل ممكناً
   */
  public canPlayAudio(sectionId: string): boolean {
    // التحقق من أن القسم ليس مقفولاً
    if (this.lockedSections.has(sectionId)) {
      return false;
    }

    // التحقق من أن الموارد متاحة
    if (!this.hasEnoughResources()) {
      return false;
    }

    // التحقق من أن القسم مسموح له بالتشغيل (إن كانت قائمة المسموح موجودة)
    if (this.allowedSections.size > 0 && !this.allowedSections.has(sectionId)) {
      return false;
    }

    // إذا كان هناك صوت يشغل الآن، يجب أن نتحقق من إمكانية التعامل معه
    if (this.isAudioPlaying()) {
      return this.playingState.maxConcurrentAudios > 1 || 
             this.playingState.sectionId === sectionId;
    }

    return true;
  }

  /**
   * قفل الصوت لقسم معين
   * يمنع هذا القسم من تشغيل أي أصوات حتى يتم فتح القفل
   * @param sectionId معرّف القسم المراد قفله
   */
  public lockAudio(sectionId: string): void {
    this.lockedSections.add(sectionId);

    // إذا كان هذا القسم يشغل صوتاً الآن، توقفه
    if (this.playingState.sectionId === sectionId) {
      this.stopAllAudio();
    }
  }

  /**
   * فتح قفل الصوت لقسم معين
   * يسمح للقسم بتشغيل الأصوات مجدداً
   * @param sectionId معرّف القسم المراد فتح قفله
   */
  public unlockAudio(sectionId: string): void {
    this.lockedSections.delete(sectionId);
  }

  /**
   * معرفة أي قسم يشغل الصوت الآن
   * @returns معرّف القسم المشغل أو null إذا لم يكن هناك صوت قيد التشغيل
   */
  public getPlayingSection(): string | null {
    return this.playingState.sectionId;
  }

  /**
   * بدء تشغيل صوت لقسم معين
   * يوقف أي أصوات أخرى إذا لزم الأمر
   * @param sectionId معرّف القسم الذي يريد تشغيل الصوت
   * @returns true إذا تم بدء التشغيل بنجاح
   */
  public startPlaying(sectionId: string): boolean {
    // التحقق من إمكانية التشغيل
    if (!this.canPlayAudio(sectionId)) {
      return false;
    }

    // إيقاف الأصوات الأخرى إذا كان هناك صوت يشغل
    if (this.isAudioPlaying() && this.playingState.sectionId !== sectionId) {
      this.stopAllAudio();
    }

    // تحديث حالة التشغيل
    this.playingState = {
      sectionId: sectionId,
      startTime: Date.now(),
      isLocked: false,
    };

    // استدعاء callback البدء إن وجد
    if (this.onAudioStart) {
      this.onAudioStart(sectionId);
    }

    return true;
  }

  /**
   * الحصول على المدة الزمنية لتشغيل الصوت الحالي (بالثواني)
   * @returns عدد الثواني منذ بدء التشغيل، أو 0 إذا لم يكن هناك صوت قيد التشغيل
   */
  public getPlayingDuration(): number {
    if (!this.isAudioPlaying() || !this.playingState.startTime) {
      return 0;
    }

    return (Date.now() - this.playingState.startTime) / 1000;
  }

  /**
   * التحقق من توفر الموارد الكافية لتشغيل الصوت
   * @returns true إذا كانت الموارد كافية
   */
  private hasEnoughResources(): boolean {
    return this.resources.availableMemory >= this.resources.minRequiredMemory;
  }

  /**
   * تحديث معلومات الموارد المتاحة
   * @param availableMemory الذاكرة المتاحة بالميجابايت
   */
  public updateResources(availableMemory: number): void {
    this.resources.availableMemory = availableMemory;

    // إذا انخفضت الموارد عن الحد الأدنى، توقف التشغيل
    if (!this.hasEnoughResources() && this.isAudioPlaying()) {
      this.stopAllAudio();
    }
  }

  /**
   * إضافة قسم إلى قائمة الأقسام المسموح لها بالتشغيل
   * إذا كانت القائمة فارغة، جميع الأقسام مسموح لها
   * @param sectionId معرّف القسم
   */
  public allowSection(sectionId: string): void {
    this.allowedSections.add(sectionId);
  }

  /**
   * إزالة قسم من قائمة الأقسام المسموح لها
   * @param sectionId معرّف القسم
   */
  public disallowSection(sectionId: string): void {
    this.allowedSections.delete(sectionId);
  }

  /**
   * مسح قائمة الأقسام المسموح لها (السماح لجميع الأقسام)
   */
  public clearAllowedSections(): void {
    this.allowedSections.clear();
  }

  /**
   * تسجيل دالة callback لحدث إيقاف الصوت
   * @param callback الدالة التي تُستدعى عند إيقاف الصوت
   */
  public onStop(callback: () => void): void {
    this.onAudioStop = callback;
  }

  /**
   * تسجيل دالة callback لحدث بدء تشغيل الصوت
   * @param callback الدالة التي تُستدعى عند بدء التشغيل
   */
  public onStart(callback: (sectionId: string) => void): void {
    this.onAudioStart = callback;
  }

  /**
   * الحصول على حالة كاملة من معلومات التشغيل
   * مفيد للتصحيح (debugging) ومراقبة النظام
   * @returns كائن يحتوي على معلومات مفصلة عن حالة التشغيل
   */
  public getStatus(): {
    isPlaying: boolean;
    playingSection: string | null;
    playingDuration: number;
    lockedSections: string[];
    allowedSections: string[];
    availableMemory: number;
    hasEnoughResources: boolean;
  } {
    return {
      isPlaying: this.isAudioPlaying(),
      playingSection: this.getPlayingSection(),
      playingDuration: this.getPlayingDuration(),
      lockedSections: Array.from(this.lockedSections),
      allowedSections: Array.from(this.allowedSections),
      availableMemory: this.resources.availableMemory,
      hasEnoughResources: this.hasEnoughResources(),
    };
  }

  /**
   * إعادة تعيين جميع حالات الحماية إلى الحالة الافتراضية
   * يُستخدم عند إعادة تشغيل التطبيق أو إعادة تهيئة النظام
   */
  public reset(): void {
    this.stopAllAudio();
    this.lockedSections.clear();
    this.allowedSections.clear();
    this.onAudioStop = null;
    this.onAudioStart = null;
    this.resources = {
      availableMemory: 512,
      maxConcurrentAudios: this.resources.maxConcurrentAudios,
      minRequiredMemory: this.resources.minRequiredMemory,
    };
  }
}

/**
 * حالة عامة واحدة من مدير حماية الصوت
 * يُستخدم في جميع أنحاء التطبيق
 */
export const audioProtectionManager = new AudioProtectionManager();
