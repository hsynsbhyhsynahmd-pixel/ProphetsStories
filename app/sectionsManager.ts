/**
 * مدير الأقسام الشامل
 * تنظيم وإدارة جميع أقسام التطبيق
 */

/**
 * أنواع الأقسام المتاحة
 */
export enum AppSection {
  HOME = 'home',
  QURAN = 'quran',
  PRAYER = 'prayer',
  AZKAR = 'azkar',
  HADITH = 'hadith',
  KHUTBAH = 'khutbah',
  RUQYAH = 'ruqyah',
  STORIES = 'stories',
  QUIZ = 'quiz',
  ADVICE = 'advice',
  AUDIO = 'audio',
  QIBLA = 'qibla',
  TASBEEH = 'tasbeeh',
  RECOVERY = 'recovery',
  ABOUT = 'about',
  SETTINGS = 'settings',
  ARCHIVE = 'archive',
}

/**
 * معلومات القسم
 */
interface SectionInfo {
  id: AppSection;
  name: string;
  nameAr: string;
  icon: string;
  description: string;
  descriptionAr: string;
  color: string;
  order: number;
  isVisible: boolean;
  requiresInternet: boolean;
  category: string;
}

/**
 * مدير الأقسام
 */
export class SectionsManager {
  /**
   * قائمة كاملة بجميع الأقسام
   */
  static readonly SECTIONS: Record<AppSection, SectionInfo> = {
    [AppSection.HOME]: {
      id: AppSection.HOME,
      name: 'Home',
      nameAr: 'الرئيسية',
      icon: 'home',
      description: 'Main Home Screen',
      descriptionAr: 'الشاشة الرئيسية للتطبيق',
      color: '#D4AF37',
      order: 0,
      isVisible: true,
      requiresInternet: false,
      category: 'main',
    },

    [AppSection.QURAN]: {
      id: AppSection.QURAN,
      name: 'Quran',
      nameAr: 'القرآن الكريم',
      icon: 'book-open',
      description: 'Quranic Recitation',
      descriptionAr: 'تلاوة كاملة للقرآن الكريم',
      color: '#1A8B5C',
      order: 1,
      isVisible: true,
      requiresInternet: false,
      category: 'religious',
    },

    [AppSection.PRAYER]: {
      id: AppSection.PRAYER,
      name: 'Prayer Times',
      nameAr: 'مواقيت الصلاة',
      icon: 'clock',
      description: 'Prayer Times and Notifications',
      descriptionAr: 'مواقيت الصلاة الدقيقة والتنبيهات',
      color: '#2C3E50',
      order: 2,
      isVisible: true,
      requiresInternet: true,
      category: 'religious',
    },

    [AppSection.AZKAR]: {
      id: AppSection.AZKAR,
      name: 'Azkar',
      nameAr: 'الأذكار',
      icon: 'spa',
      description: 'Islamic Remembrances',
      descriptionAr: 'مكتبة شاملة من الأذكار والأدعية',
      color: '#16A085',
      order: 3,
      isVisible: true,
      requiresInternet: false,
      category: 'religious',
    },

    [AppSection.HADITH]: {
      id: AppSection.HADITH,
      name: 'Hadith',
      nameAr: 'الأحاديث الشريفة',
      icon: 'scroll',
      description: 'Authenticated Hadith',
      descriptionAr: 'أحاديث موثقة مع شروحات علمية',
      color: '#E74C3C',
      order: 4,
      isVisible: true,
      requiresInternet: false,
      category: 'religious',
    },

    [AppSection.KHUTBAH]: {
      id: AppSection.KHUTBAH,
      name: 'Sermons',
      nameAr: 'الخطب والدروس',
      icon: 'microphone',
      description: 'Islamic Sermons and Lessons',
      descriptionAr: 'خطب دينية مختارة ودروس إسلامية',
      color: '#9B59B6',
      order: 5,
      isVisible: true,
      requiresInternet: false,
      category: 'educational',
    },

    [AppSection.RUQYAH]: {
      id: AppSection.RUQYAH,
      name: 'Ruqyah',
      nameAr: 'الرقية الشرعية',
      icon: 'shield-check',
      description: 'Islamic Healing Recitations',
      descriptionAr: 'الرقية الشرعية الموثوقة',
      color: '#3498DB',
      order: 6,
      isVisible: true,
      requiresInternet: false,
      category: 'religious',
    },

    [AppSection.STORIES]: {
      id: AppSection.STORIES,
      name: 'Stories',
      nameAr: 'قصص الأنبياء',
      icon: 'book-multiple',
      description: 'Stories of Prophets',
      descriptionAr: 'قصص الأنبياء والصحابة',
      color: '#F39C12',
      order: 7,
      isVisible: true,
      requiresInternet: false,
      category: 'educational',
    },

    [AppSection.QUIZ]: {
      id: AppSection.QUIZ,
      name: 'Quiz',
      nameAr: 'المسابقات والألعاب',
      icon: 'gamepad-2',
      description: 'Islamic Games and Quizzes',
      descriptionAr: 'ألعاب وأسئلة إسلامية تعليمية',
      color: '#1ABC9C',
      order: 8,
      isVisible: true,
      requiresInternet: false,
      category: 'educational',
    },

    [AppSection.ADVICE]: {
      id: AppSection.ADVICE,
      name: 'Advice',
      nameAr: 'النصائح والفوائد',
      icon: 'lightbulb',
      description: 'Islamic Tips and Benefits',
      descriptionAr: 'نصائح إسلامية وفوائد دينية',
      color: '#E67E22',
      order: 9,
      isVisible: true,
      requiresInternet: false,
      category: 'educational',
    },

    [AppSection.AUDIO]: {
      id: AppSection.AUDIO,
      name: 'Audio Stories',
      nameAr: 'القصص الصوتية',
      icon: 'music',
      description: 'Audio Islamic Content',
      descriptionAr: 'قصص وأحاديث صوتية مختارة',
      color: '#34495E',
      order: 10,
      isVisible: true,
      requiresInternet: false,
      category: 'media',
    },

    [AppSection.QIBLA]: {
      id: AppSection.QIBLA,
      name: 'Qibla Finder',
      nameAr: 'اتجاه القبلة',
      icon: 'compass',
      description: 'Find Qibla Direction',
      descriptionAr: 'تحديد اتجاه الكعبة بدقة',
      color: '#2C3E50',
      order: 11,
      isVisible: true,
      requiresInternet: true,
      category: 'utility',
    },

    [AppSection.TASBEEH]: {
      id: AppSection.TASBEEH,
      name: 'Digital Tasbih',
      nameAr: 'السبحة الذكية',
      icon: 'counter',
      description: 'Digital Islamic Counter',
      descriptionAr: 'عداد ذكي للتسبيح والتكبير',
      color: '#16A085',
      order: 12,
      isVisible: true,
      requiresInternet: false,
      category: 'utility',
    },

    [AppSection.RECOVERY]: {
      id: AppSection.RECOVERY,
      name: 'Recovery Path',
      nameAr: 'طريق التعافي',
      icon: 'flower-2',
      description: 'Personal Development',
      descriptionAr: 'خطوات إيمانية للتطور الشخصي',
      color: '#27AE60',
      order: 13,
      isVisible: true,
      requiresInternet: false,
      category: 'self-improvement',
    },

    [AppSection.ARCHIVE]: {
      id: AppSection.ARCHIVE,
      name: 'Archive',
      nameAr: 'الأرشيف',
      icon: 'archive',
      description: 'Saved Content',
      descriptionAr: 'المحتوى المحفوظ والمفضل',
      color: '#7F8C8D',
      order: 14,
      isVisible: true,
      requiresInternet: false,
      category: 'personal',
    },

    [AppSection.ABOUT]: {
      id: AppSection.ABOUT,
      name: 'About Us',
      nameAr: 'من نحن',
      icon: 'information',
      description: 'About the Application',
      descriptionAr: 'معلومات عن التطبيق والفريق',
      color: '#D4AF37',
      order: 15,
      isVisible: true,
      requiresInternet: false,
      category: 'info',
    },

    [AppSection.SETTINGS]: {
      id: AppSection.SETTINGS,
      name: 'Settings',
      nameAr: 'الإعدادات',
      icon: 'cog',
      description: 'App Settings',
      descriptionAr: 'إعدادات التطبيق والحسابات',
      color: '#95A5A6',
      order: 16,
      isVisible: true,
      requiresInternet: false,
      category: 'system',
    },
  };

  /**
   * الحصول على قائمة الأقسام الرئيسية
   */
  static getMainSections(): SectionInfo[] {
    return Object.values(this.SECTIONS)
      .filter((section) => section.isVisible && section.category !== 'system' && section.category !== 'info')
      .sort((a, b) => a.order - b.order);
  }

  /**
   * الحصول على أقسام فئة معينة
   */
  static getSectionsByCategory(category: string): SectionInfo[] {
    return Object.values(this.SECTIONS)
      .filter((section) => section.category === category && section.isVisible)
      .sort((a, b) => a.order - b.order);
  }

  /**
   * الحصول على معلومات قسم معين
   */
  static getSectionInfo(sectionId: AppSection): SectionInfo | null {
    return this.SECTIONS[sectionId] || null;
  }

  /**
   * التحقق من توفر الإنترنت المطلوب
   */
  static requiresInternet(sectionId: AppSection): boolean {
    const section = this.SECTIONS[sectionId];
    return section ? section.requiresInternet : false;
  }

  /**
   * الفئات المتاحة
   */
  static getCategories(): string[] {
    const categories = new Set<string>();
    Object.values(this.SECTIONS).forEach((section) => {
      if (section.isVisible) {
        categories.add(section.category);
      }
    });
    return Array.from(categories);
  }

  /**
   * الحصول على جميع الأقسام المرئية
   */
  static getVisibleSections(): SectionInfo[] {
    return Object.values(this.SECTIONS)
      .filter((section) => section.isVisible)
      .sort((a, b) => a.order - b.order);
  }

  /**
   * البحث عن قسم
   */
  static searchSection(query: string): SectionInfo[] {
    const lowerQuery = query.toLowerCase();
    return this.getVisibleSections().filter(
      (section) =>
        section.name.toLowerCase().includes(lowerQuery) ||
        section.nameAr.includes(query) ||
        section.description.toLowerCase().includes(lowerQuery) ||
        section.descriptionAr.includes(query)
    );
  }

  /**
   * الحصول على الأقسام المفضلة
   */
  static getFavoriteSections(): SectionInfo[] {
    const favorites = [
      AppSection.QURAN,
      AppSection.PRAYER,
      AppSection.AZKAR,
      AppSection.HADITH,
    ];
    return favorites
      .map((id) => this.SECTIONS[id])
      .filter((section) => section && section.isVisible);
  }

  /**
   * الحصول على الأقسام الموصى بها
   */
  static getRecommendedSections(): SectionInfo[] {
    return this.getMainSections().slice(0, 6);
  }
}

/**
 * تصدير الدوال المساعدة
 */
export const getSections = () => SectionsManager.getMainSections();
export const getSectionsByCategory = (category: string) =>
  SectionsManager.getSectionsByCategory(category);
export const getSectionInfo = (id: AppSection) => SectionsManager.getSectionInfo(id);
