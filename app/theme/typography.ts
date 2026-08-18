/**
 * نظام التايبوغرافيا الاحترافي
 * تصنيفات نصية موحدة وفاخرة
 */

import { Platform } from 'react-native';

export const Typography = {
  // العناوين الكبرى
  displayLarge: {
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 56,
    letterSpacing: -0.5,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },

  displayMedium: {
    fontSize: 40,
    fontWeight: '700',
    lineHeight: 48,
    letterSpacing: -0.3,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },

  displaySmall: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
    letterSpacing: 0,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },

  // العناوين
  headlineLarge: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    letterSpacing: 0,
  },

  headlineMedium: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
    letterSpacing: 0.1,
  },

  headlineSmall: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    letterSpacing: 0.1,
  },

  // العناوين الجانبية
  titleLarge: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
    letterSpacing: 0.15,
  },

  titleMedium: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    letterSpacing: 0.15,
  },

  titleSmall: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: 0.1,
  },

  // النصوص الأساسية
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    letterSpacing: 0.15,
  },

  bodyMedium: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: 0.25,
  },

  bodySmall: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: 0.4,
  },

  // النصوص الصغيرة والعلامات
  labelLarge: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: 0.1,
  },

  labelMedium: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0.5,
  },

  labelSmall: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0.5,
  },

  // نصوص خاصة
  quran: {
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 32,
    letterSpacing: 0.3,
    color: '#D4AF37', // ذهبي
  },

  hadith: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 24,
    letterSpacing: 0.2,
    fontStyle: 'italic',
  },

  adkar: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 26,
    letterSpacing: 0.1,
  },
};

/**
 * أنماط النصوص المخصصة
 */
export const TextStyles = {
  // النصوص الإسلامية الفاخرة
  quranic: {
    ...Typography.quran,
    textAlign: 'center',
    color: '#D4AF37',
  },

  // النصوص المشروحة
  explanation: {
    ...Typography.bodyMedium,
    fontStyle: 'italic',
    opacity: 0.8,
  },

  // التسبيح والذكر
  tasbih: {
    ...Typography.adkar,
    fontWeight: '600',
    textAlign: 'center',
  },

  // الأخطاء والتنبيهات
  error: {
    ...Typography.bodySmall,
    color: '#E74C3C',
    fontWeight: '500',
  },

  // النجاح
  success: {
    ...Typography.bodySmall,
    color: '#27AE60',
    fontWeight: '500',
  },
};

/**
 * الأوزان المختلفة للخطوط
 */
export const FontWeights = {
  thin: '100',
  extraLight: '200',
  light: '300',
  normal: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
  extraBold: '800',
  black: '900',
} as const;
