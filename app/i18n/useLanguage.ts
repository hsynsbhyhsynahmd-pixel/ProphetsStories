/**
 * Hook لإدارة اللغات والاتجاه النصي (RTL/LTR)
 * يتعامل مع حفظ واسترجاع تفضيلات المستخدم
 */

import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager } from 'react-native';
import { SupportedLanguage, getTranslation } from './index';

/**
 * Hook useLanguage - إدارة اللغات والاتجاه النصي
 * @returns {Object} كائن يحتوي على اللغة الحالية وأدوات التعديل
 */
export function useLanguage() {
  const [language, setLanguage] = useState<SupportedLanguage>('ar');
  const [isLoading, setIsLoading] = useState(true);
  const [isRTL, setIsRTL] = useState(false);

  /**
   * تحميل اللغة المحفوظة عند بدء التطبيق
   */
  useEffect(() => {
    loadLanguage();
  }, []);

  /**
   * تحميل اللغة من التخزين المحلي
   */
  const loadLanguage = async () => {
    try {
      const saved = await AsyncStorage.getItem('app_language');
      const lang = (saved as SupportedLanguage) || 'ar';
      setLanguage(lang);
      applyLanguageSettings(lang);
    } catch (e) {
      console.error('خطأ في تحميل اللغة:', e);
      applyLanguageSettings('ar');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * تطبيق إعدادات اللغة (اتجاه النص وغيره)
   */
  const applyLanguageSettings = (lang: SupportedLanguage) => {
    const rtlLanguages = ['ar', 'ur'];
    const shouldBeRTL = rtlLanguages.includes(lang);

    I18nManager.allowRTL(shouldBeRTL);
    I18nManager.forceRTL(shouldBeRTL);
    setIsRTL(shouldBeRTL);
  };

  /**
   * تغيير اللغة الحالية
   */
  const changeLanguage = async (newLanguage: SupportedLanguage) => {
    try {
      await AsyncStorage.setItem('app_language', newLanguage);
      setLanguage(newLanguage);
      applyLanguageSettings(newLanguage);
    } catch (e) {
      console.error('خطأ في تغيير اللغة:', e);
    }
  };

  /**
   * الحصول على ترجمة مفتاح معين
   */
  const t = (key: string): string => getTranslation(language, key);

  return {
    language,
    changeLanguage,
    t,
    isLoading,
    isRTL,
  };
}
