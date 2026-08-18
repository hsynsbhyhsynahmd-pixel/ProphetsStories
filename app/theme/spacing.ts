/**
 * نظام التباعد والتخطيط (Spacing & Layout System)
 * نسق موحد لجميع المسافات والحاشية والهوامش
 */

export const Spacing = {
  // تباعد أساسي (4px قاعدة)
  xs: 4,      // Extra Small
  sm: 8,      // Small
  md: 12,     // Medium
  lg: 16,     // Large
  xl: 20,     // Extra Large
  xxl: 24,    // 2X Large
  xxxl: 32,   // 3X Large
  huge: 40,   // Huge
  massive: 48, // Massive
};

/**
 * نظام الحدود والزوايا (Border Radius)
 */
export const BorderRadius = {
  none: 0,
  xs: 4,      // زاوية حادة جداً
  sm: 8,      // زاوية حادة
  md: 12,     // زاوية متوسطة
  lg: 16,     // زاوية ناعمة
  xl: 20,     // زاوية ناعمة جداً
  xxl: 24,    // زاوية ناعمة جداً جداً
  full: 999,  // دائري تماماً
};

/**
 * أحجام الحاويات الشائعة (Container Sizes)
 */
export const ContainerSizes = {
  xs: 280,    // Extra Small - الهواتف الصغيرة
  sm: 320,    // Small
  md: 360,    // Medium
  lg: 400,    // Large
  xl: 440,    // Extra Large
  full: '100%', // كامل العرض
};

/**
 * أحجام الأيقونات الموحدة
 */
export const IconSizes = {
  xs: 16,     // أيقونة صغيرة جداً
  sm: 20,     // أيقونة صغيرة
  md: 24,     // أيقونة متوسطة (الافتراضي)
  lg: 32,     // أيقونة كبيرة
  xl: 40,     // أيقونة كبيرة جداً
  xxl: 48,    // أيقونة ضخمة
};

/**
 * أحجام الأزرار الموحدة
 */
export const ButtonSizes = {
  small: {
    height: 32,
    paddingHorizontal: Spacing.md,
    fontSize: 12,
  },
  medium: {
    height: 40,
    paddingHorizontal: Spacing.lg,
    fontSize: 14,
  },
  large: {
    height: 48,
    paddingHorizontal: Spacing.xl,
    fontSize: 16,
  },
  extraLarge: {
    height: 56,
    paddingHorizontal: Spacing.xxl,
    fontSize: 18,
  },
};

/**
 * أحجام البطاقات الموحدة (Card Sizes)
 */
export const CardSizes = {
  compact: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  standard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  comfortable: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
  },
  spacious: {
    padding: Spacing.xxl,
    borderRadius: BorderRadius.xl,
  },
};

/**
 * نظام المسافات للقائمة التنقل (Navigation Spacing)
 */
export const NavigationSpacing = {
  tabBarHeight: 56,
  headerHeight: 56,
  headerPadding: Spacing.lg,
  horizontalPadding: Spacing.lg,
  verticalPadding: Spacing.md,
};

/**
 * نظام المسافات الداخلية (Inner Spacing)
 */
export const InnerSpacing = {
  tight: Spacing.sm,      // 8px
  normal: Spacing.md,     // 12px
  comfortable: Spacing.lg, // 16px
  spacious: Spacing.xl,   // 20px
};

/**
 * نظام المسافات الخارجية (Outer Spacing)
 */
export const OuterSpacing = {
  tight: Spacing.md,      // 12px
  normal: Spacing.lg,     // 16px
  comfortable: Spacing.xl, // 20px
  spacious: Spacing.xxl,  // 24px
};

/**
 * أحجام قائمة الكمدة (List Item Heights)
 */
export const ListItemHeights = {
  compact: 40,
  comfortable: 56,
  spacious: 72,
};

/**
 * أحجام نوافذ الحوار (Dialog/Modal Sizes)
 */
export const DialogSizes = {
  small: 280,
  medium: 360,
  large: 440,
  maxWidth: '90%',
};

/**
 * أحجام الشاشات (Breakpoints)
 */
export const Breakpoints = {
  xs: 0,      // أجهزة صغيرة جداً
  sm: 340,    // أجهزة صغيرة
  md: 420,    // أجهزة متوسطة
  lg: 600,    // أجهزة كبيرة
  xl: 1200,   // أجهزة كبيرة جداً
};

/**
 * أحجام الصور الموحدة
 */
export const ImageSizes = {
  thumbnail: 48,
  small: 96,
  medium: 144,
  large: 240,
  full: 360,
};
