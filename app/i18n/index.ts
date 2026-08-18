/**
 * نظام اللغات المتعددة (Internationalization System)
 * يدعم اللغات: العربية، الإنجليزية، الفرنسية، الأردو، الإندونيسية
 */

export const SUPPORTED_LANGUAGES = {
  ar: { name: 'العربية', nativeName: 'العربية', flag: '🇸🇦' },
  en: { name: 'English', nativeName: 'English', flag: '🇬🇧' },
  fr: { name: 'Français', nativeName: 'Français', flag: '🇫🇷' },
  ur: { name: 'اردو', nativeName: 'اردو', flag: '🇵🇰' },
  id: { name: 'Bahasa Indonesia', nativeName: 'Bahasa Indonesia', flag: '🇮🇩' },
};

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;

// قاموس الترجمات الشامل
export const translations: Record<SupportedLanguage, Record<string, string>> = {
  ar: {
    // الشاشة الرئيسية
    'welcome': 'أهلاً وسهلاً',
    'welcome_subtitle': 'تطبيق إسلامي شامل',
    'quran': 'القرآن الكريم',
    'prayer_times': 'مواقيت الصلاة',
    'adhkar': 'الأذكار',
    'tutorials': 'الدروس',
    'select_language': 'اختر اللغة',
    'settings': 'الإعدادات',
    'about': 'عن التطبيق',
    
    // الدليل التفاعلي
    'guide_welcome': 'مرحباً بك في يقين الإيمان',
    'guide_welcome_desc': 'تطبيق إسلامي شامل يجمع بين العلم والعبادة',
    'guide_step1': 'هذا التطبيق يوفر لك القرآن الكريم بتلاوات متعددة من القراء المشهورين',
    'guide_step2': 'اضغط على أي سورة لتشغيل التلاوة والاستماع بسهولة',
    'guide_step3': 'استخدم مواقيت الصلاة الدقيقة للدعاء والتذكر في أوقات العبادة',
    'guide_step4': 'اقرأ الأذكار والأدعية المأثورة يومياً',
    'guide_step5': 'تعلم من قصص الأنبياء والدروس الإسلامية المهمة',
    'guide_done': 'تم! استمتع بكل ميزات التطبيق وادعُ بظهر الغيب',
    'next': 'التالي',
    'skip': 'تخطي',
    'finish': 'إنهاء',
    'start_tour': 'ابدأ الجولة',

    // الإعدادات والخيارات
    'dark_mode': 'الوضع الليلي',
    'language': 'اللغة',
    'notifications': 'الإشعارات',
    'sound': 'الصوت',
    'app_info': 'معلومات التطبيق',
    'version': 'الإصدار',
    'privacy': 'سياسة الخصوصية',
    'terms': 'شروط الاستخدام',

    // رسائل عامة
    'loading': 'جاري التحميل...',
    'error': 'حدث خطأ',
    'try_again': 'حاول مرة أخرى',
    'cancel': 'إلغاء',
    'ok': 'موافق',
    'delete': 'حذف',
    'save': 'حفظ',
    'close': 'إغلاق',
  },
  en: {
    'welcome': 'Welcome',
    'welcome_subtitle': 'Comprehensive Islamic App',
    'quran': 'Quran',
    'prayer_times': 'Prayer Times',
    'adhkar': 'Adhkar',
    'tutorials': 'Lessons',
    'select_language': 'Select Language',
    'settings': 'Settings',
    'about': 'About',
    
    'guide_welcome': 'Welcome to Yaqeen Al-Iman',
    'guide_welcome_desc': 'A comprehensive Islamic app combining knowledge and worship',
    'guide_step1': 'This app provides the Quran with multiple recitations from renowned reciters',
    'guide_step2': 'Tap any Surah to play the recitation and listen easily',
    'guide_step3': 'Use accurate prayer times to pray and remember at worship times',
    'guide_step4': 'Read daily narrated Adhkar and supplications',
    'guide_step5': 'Learn from the stories of the Prophets and important Islamic lessons',
    'guide_done': 'Done! Enjoy all app features and pray for us',
    'next': 'Next',
    'skip': 'Skip',
    'finish': 'Finish',
    'start_tour': 'Start Tour',

    'dark_mode': 'Dark Mode',
    'language': 'Language',
    'notifications': 'Notifications',
    'sound': 'Sound',
    'app_info': 'App Information',
    'version': 'Version',
    'privacy': 'Privacy Policy',
    'terms': 'Terms of Use',

    'loading': 'Loading...',
    'error': 'An error occurred',
    'try_again': 'Try Again',
    'cancel': 'Cancel',
    'ok': 'OK',
    'delete': 'Delete',
    'save': 'Save',
    'close': 'Close',
  },
  fr: {
    'welcome': 'Bienvenue',
    'welcome_subtitle': 'Application Islamique Complète',
    'quran': 'Coran',
    'prayer_times': 'Horaires de Prière',
    'adhkar': 'Adhkar',
    'tutorials': 'Leçons',
    'select_language': 'Sélectionner la Langue',
    'settings': 'Paramètres',
    'about': 'À propos',
    
    'guide_welcome': 'Bienvenue dans Yaqeen Al-Iman',
    'guide_welcome_desc': 'Une application islamique complète combinant savoir et culte',
    'guide_step1': 'Cette application fournit le Coran avec plusieurs récitations de récitants renommés',
    'guide_step2': 'Appuyez sur une sourate pour lire la récitation et écoutez facilement',
    'guide_step3': 'Utilisez les horaires précis de la prière pour prier et vous souvenir',
    'guide_step4': 'Lisez des Adhkar et des supplications narratives quotidiens',
    'guide_step5': 'Apprenez des histoires des Prophètes et des leçons islamiques importantes',
    'guide_done': 'Terminé! Profitez de toutes les fonctionnalités de l\'application',
    'next': 'Suivant',
    'skip': 'Ignorer',
    'finish': 'Terminer',
    'start_tour': 'Commencer la Visite',

    'dark_mode': 'Mode Sombre',
    'language': 'Langue',
    'notifications': 'Notifications',
    'sound': 'Son',
    'app_info': 'Informations sur l\'Application',
    'version': 'Version',
    'privacy': 'Politique de Confidentialité',
    'terms': 'Conditions d\'Utilisation',

    'loading': 'Chargement...',
    'error': 'Une erreur s\'est produite',
    'try_again': 'Réessayer',
    'cancel': 'Annuler',
    'ok': 'OK',
    'delete': 'Supprimer',
    'save': 'Enregistrer',
    'close': 'Fermer',
  },
  ur: {
    'welcome': 'خوش آمدید',
    'welcome_subtitle': 'جامع اسلامی ایپ',
    'quran': 'قرآن',
    'prayer_times': 'نمازوں کے اوقات',
    'adhkar': 'اذکار',
    'tutorials': 'سبق',
    'select_language': 'زبان منتخب کریں',
    'settings': 'ترتیبات',
    'about': 'کے بارے میں',
    
    'guide_welcome': 'یقین الایمان میں خوش آمدید',
    'guide_welcome_desc': 'علم اور عبادت کو یکجا کرتی جامع اسلامی ایپ',
    'guide_step1': 'یہ ایپ متعدد تلاوتوں کے ساتھ قرآن فراہم کرتی ہے',
    'guide_step2': 'تلاوت چلانے کے لیے کوئی سورہ دبائیں',
    'guide_step3': 'نماز کے اوقات کا صحیح استعمال کریں',
    'guide_step4': 'روزانہ اذکار اور دعائیں پڑھیں',
    'guide_step5': 'انبیاء کی کہانیوں سے سیکھیں',
    'guide_done': 'ہو گیا! ایپ سے لطف اندوز ہوں',
    'next': 'اگلا',
    'skip': 'چھوڑ دیں',
    'finish': 'مکمل',
    'start_tour': 'ٹور شروع کریں',

    'dark_mode': 'رات کا موڈ',
    'language': 'زبان',
    'notifications': 'اطلاعات',
    'sound': 'آواز',
    'app_info': 'ایپ کی معلومات',
    'version': 'ورژن',
    'privacy': 'نجی معلومات کی حفاظت',
    'terms': 'استعمال کی شرائط',

    'loading': 'لوڈ ہو رہا ہے...',
    'error': 'ایک خرابی واقع ہوئی',
    'try_again': 'دوبارہ کوشش کریں',
    'cancel': 'منسوخ',
    'ok': 'ٹھیک ہے',
    'delete': 'حذف',
    'save': 'محفوظ کریں',
    'close': 'بند کریں',
  },
  id: {
    'welcome': 'Selamat Datang',
    'welcome_subtitle': 'Aplikasi Islam Komprehensif',
    'quran': 'Al-Quran',
    'prayer_times': 'Waktu Salat',
    'adhkar': 'Dzikir',
    'tutorials': 'Pelajaran',
    'select_language': 'Pilih Bahasa',
    'settings': 'Pengaturan',
    'about': 'Tentang',
    
    'guide_welcome': 'Selamat Datang di Yaqeen Al-Iman',
    'guide_welcome_desc': 'Aplikasi Islam komprehensif yang menggabungkan ilmu dan ibadah',
    'guide_step1': 'Aplikasi ini menyediakan Al-Quran dengan berbagai tilawah dari penghafal terkenal',
    'guide_step2': 'Ketuk surah apa pun untuk memutar tilawah dan mendengarkan dengan mudah',
    'guide_step3': 'Gunakan waktu salat yang akurat untuk berdoa dan mengingat',
    'guide_step4': 'Baca dzikir dan doa harian yang terukir',
    'guide_step5': 'Pelajari dari cerita Para Nabi dan pelajaran Islam penting',
    'guide_done': 'Selesai! Nikmati semua fitur aplikasi',
    'next': 'Berikutnya',
    'skip': 'Lewati',
    'finish': 'Selesai',
    'start_tour': 'Mulai Tur',

    'dark_mode': 'Mode Gelap',
    'language': 'Bahasa',
    'notifications': 'Notifikasi',
    'sound': 'Suara',
    'app_info': 'Informasi Aplikasi',
    'version': 'Versi',
    'privacy': 'Kebijakan Privasi',
    'terms': 'Syarat Penggunaan',

    'loading': 'Memuat...',
    'error': 'Terjadi kesalahan',
    'try_again': 'Coba Lagi',
    'cancel': 'Batal',
    'ok': 'OK',
    'delete': 'Hapus',
    'save': 'Simpan',
    'close': 'Tutup',
  },
};

/**
 * الحصول على ترجمة
 * @param language - اللغة المطلوبة
 * @param key - مفتاح الترجمة
 * @returns النص المترجم أو المفتاح إذا لم توجد الترجمة
 */
export function getTranslation(language: SupportedLanguage, key: string): string {
  return translations[language]?.[key] || key;
}

/**
 * الحصول على جميع ترجمات لغة معينة
 */
export function getAllTranslations(language: SupportedLanguage): Record<string, string> {
  return translations[language] || translations.ar;
}
