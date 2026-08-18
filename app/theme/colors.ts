/**
 * نظام الألوان الاحترافي لتطبيق يقين الإيمان
 * ألوان إسلامية فاخرة تعكس جمال الدين
 */

export const Colors = {
  // الألوان الأساسية - الذهب والأخضر الإسلامي
  primary: {
    gold: '#D4AF37',           // ذهب فاخر
    darkGold: '#B8860B',       // ذهب غامق
    lightGold: '#FFD700',      // ذهب فاتح
    islamicGreen: '#1A8B5C',   // أخضر إسلامي
    deepGreen: '#0D5A3F',      // أخضر عميق
  },

  // الألوان الثانوية
  secondary: {
    emerald: '#27AE60',        // زمردي فاخر
    teal: '#16A085',           // فيروزي
    sapphire: '#2C3E50',       // زريقي
    navy: '#1C3144',           // أزرق بحري عميق
    midnight: '#0F1419',       // منتصف الليل
  },

  // الألوان المحايدة الفاخرة
  neutral: {
    cream: '#FFF8F3',          // كريمي فاتح
    ivory: '#FFFFF0',          // عاجي
    lightGray: '#F5F3F0',      // رمادي فاتح
    silver: '#C0C0C0',         // فضي
    charcoal: '#36454F',       // فحمي
    black: '#0A0A0A',          // أسود محض
  },

  // ألوان اللهجات والتمييز
  accent: {
    amber: '#FFC107',          // عنبري
    rose: '#E91E63',           // وردي عميق
    coral: '#FF6B6B',          // مرجاني
    purple: '#9C27B0',         // بنفسجي ملكي
    violet: '#8B008B',         // بنفسجي غامق
  },

  // حالات خاصة
  status: {
    success: '#27AE60',        // نجاح - أخضر
    error: '#E74C3C',          // خطأ - أحمر
    warning: '#F39C12',        // تحذير - برتقالي
    info: '#3498DB',           // معلومة - أزرق
  },

  // الشفافيات والتدرجات
  transparent: {
    black10: 'rgba(0, 0, 0, 0.1)',
    black20: 'rgba(0, 0, 0, 0.2)',
    black30: 'rgba(0, 0, 0, 0.3)',
    black50: 'rgba(0, 0, 0, 0.5)',
    white10: 'rgba(255, 255, 255, 0.1)',
    white20: 'rgba(255, 255, 255, 0.2)',
    white30: 'rgba(255, 255, 255, 0.3)',
    white50: 'rgba(255, 255, 255, 0.5)',
  },

  // الوضع الفاتح (Light Mode)
  light: {
    background: '#FFFBF5',
    surface: '#FFFFFF',
    surfaceVariant: '#F9F6F1',
    onBackground: '#2C2825',
    onSurface: '#1F1B17',
    border: '#E8E3DB',
  },

  // الوضع الغامق (Dark Mode)
  dark: {
    background: '#0F1419',
    surface: '#1A1F28',
    surfaceVariant: '#252D38',
    onBackground: '#FFF8F3',
    onSurface: '#FFFBF5',
    border: '#35404D',
  },

  // تدرجات جميلة
  gradients: {
    // تدرج ذهبي إسلامي
    islamicGold: {
      start: '#D4AF37',
      end: '#FFD700',
    },
    // تدرج أخضر إسلامي
    islamicGreen: {
      start: '#1A8B5C',
      end: '#27AE60',
    },
    // تدرج سماوي (الفجر)
    dawn: {
      start: '#667eea',
      end: '#764ba2',
    },
    // تدرج غروب
    sunset: {
      start: '#FF6B6B',
      end: '#FFD93D',
    },
    // تدرج محراب مسجد
    mihrab: {
      start: '#1C3144',
      end: '#2C5F5D',
    },
    // تدرج فاخر
    luxury: {
      start: '#2C3E50',
      end: '#D4AF37',
    },
  },

  // نظام الظلال (Shadow System)
  shadow: {
    subtle: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    },
    elevated: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 10,
    },
    prominent: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.35,
      shadowRadius: 20,
      elevation: 15,
    },
  },
};

/**
 * نظام الألوان السياقي
 * يتغير تلقائياً بناءً على الوضع (فاتح/غامق)
 */
export const getContextColors = (isDark: boolean = true) => {
  return {
    background: isDark ? Colors.dark.background : Colors.light.background,
    surface: isDark ? Colors.dark.surface : Colors.light.surface,
    surfaceVariant: isDark ? Colors.dark.surfaceVariant : Colors.light.surfaceVariant,
    text: isDark ? Colors.dark.onSurface : Colors.light.onSurface,
    textSecondary: isDark 
      ? Colors.transparent.white50 
      : Colors.transparent.black50,
    border: isDark ? Colors.dark.border : Colors.light.border,
    primary: Colors.primary.gold,
    secondary: Colors.secondary.emerald,
  };
};
