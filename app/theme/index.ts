/**
 * نظام الـ Theme الموحد
 * يجمع جميع أنظمة التصميم: الألوان والتايبوغرافيا والتباعد
 */

export { Colors, getContextColors } from './colors';
export { Typography, TextStyles, FontWeights } from './typography';
export {
  Spacing,
  BorderRadius,
  ContainerSizes,
  IconSizes,
  ButtonSizes,
  CardSizes,
  NavigationSpacing,
  InnerSpacing,
  OuterSpacing,
  ListItemHeights,
  DialogSizes,
  Breakpoints,
  ImageSizes,
} from './spacing';

import { Colors, getContextColors } from './colors';
import { Typography, TextStyles } from './typography';
import {
  Spacing,
  BorderRadius,
  IconSizes,
  ButtonSizes,
  CardSizes,
} from './spacing';

/**
 * شيء موحد يحتوي على كل نظام التصميم
 */
export const Theme = {
  colors: Colors,
  typography: Typography,
  textStyles: TextStyles,
  spacing: Spacing,
  borderRadius: BorderRadius,
  iconSizes: IconSizes,
  buttonSizes: ButtonSizes,
  cardSizes: CardSizes,
  
  // دوال مساعدة شائعة
  getContextColors,
};

/**
 * تنسيقات جاهزة للاستخدام الفوري
 */
export const QuickStyles = {
  // بطاقة فاخرة
  luxuryCard: {
    backgroundColor: '#1A1F28',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Colors.shadow.elevated,
  },

  // زر ذهبي فاخر
  luxuryButton: {
    backgroundColor: Colors.primary.gold,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // عنوان رئيسي
  mainHeader: {
    ...Typography.headlineLarge,
    color: Colors.primary.gold,
    fontWeight: '700',
  },

  // عنوان فرعي
  subHeader: {
    ...Typography.titleMedium,
    color: Colors.secondary.emerald,
  },

  // نص أساسي
  bodyText: {
    ...Typography.bodyMedium,
    color: Colors.dark.onSurface,
  },

  // نص ثانوي
  secondaryText: {
    ...Typography.bodySmall,
    color: Colors.dark.onSurface,
    opacity: 0.7,
  },

  // تقسيم خط
  divider: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginVertical: Spacing.md,
  },

  // حاوية الشاشة
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    padding: Spacing.lg,
  },

  // صف أفقي
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // عمود رأسي
  column: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },

  // توسيط
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export default Theme;
