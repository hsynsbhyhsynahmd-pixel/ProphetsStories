/**
 * متجر الحالة العام للتطبيق (Zustand Store)
 * إدارة موحدة لحالة التطبيق بدون Redux
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id?: string;
  name: string;
  email?: string;
  avatar?: string;
  theme: 'light' | 'dark';
  language: 'ar' | 'en';
  lastUpdated?: number;
}

interface PrayerTime {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  imsak?: string;
}

interface AppStore {
  // المستخدم والإعدادات
  user: User | null;
  setUser: (user: User | null) => void;
  
  isDarkMode: boolean;
  setIsDarkMode: (isDark: boolean) => void;
  
  language: 'ar' | 'en';
  setLanguage: (lang: 'ar' | 'en') => void;

  // مواقيت الصلاة
  prayerTimes: PrayerTime | null;
  setPrayerTimes: (times: PrayerTime) => void;

  // موقع المستخدم
  userLocation: {
    latitude: number | null;
    longitude: number | null;
    city?: string;
  };
  setUserLocation: (location: any) => void;

  // الإشعارات
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;

  // الصوت
  volume: number;
  setVolume: (volume: number) => void;

  // الحالة العامة
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // دوال مساعدة
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
  reset: () => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // الحالة الأولية
  user: null,
  isDarkMode: true,
  language: 'ar',
  prayerTimes: null,
  userLocation: {
    latitude: null,
    longitude: null,
  },
  notificationsEnabled: true,
  volume: 1,
  isLoading: false,

  // دوال التعديل
  setUser: (user) => set({ user }),
  setIsDarkMode: (isDark) => set({ isDarkMode: isDark }),
  setLanguage: (lang) => set({ language: lang }),
  setPrayerTimes: (times) => set({ prayerTimes: times }),
  setUserLocation: (location) => set({ userLocation: location }),
  setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
  setIsLoading: (loading) => set({ isLoading: loading }),

  // حفظ الحالة في التخزين المحلي
  saveToStorage: async () => {
    try {
      const state = get();
      const dataToSave = {
        user: state.user,
        isDarkMode: state.isDarkMode,
        language: state.language,
        notificationsEnabled: state.notificationsEnabled,
        volume: state.volume,
      };
      await AsyncStorage.setItem('appState', JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  },

  // تحميل الحالة من التخزين المحلي
  loadFromStorage: async () => {
    try {
      const data = await AsyncStorage.getItem('appState');
      if (data) {
        const parsedData = JSON.parse(data);
        set({
          user: parsedData.user,
          isDarkMode: parsedData.isDarkMode ?? true,
          language: parsedData.language ?? 'ar',
          notificationsEnabled: parsedData.notificationsEnabled ?? true,
          volume: parsedData.volume ?? 1,
        });
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
    }
  },

  // إعادة تعيين الحالة
  reset: () => {
    set({
      user: null,
      isDarkMode: true,
      language: 'ar',
      prayerTimes: null,
      userLocation: { latitude: null, longitude: null },
      notificationsEnabled: true,
      volume: 1,
      isLoading: false,
    });
  },
}));

// Listener لحفظ الحالة تلقائياً عند التغيير
useAppStore.subscribe(
  (state) => ({
    user: state.user,
    isDarkMode: state.isDarkMode,
    language: state.language,
    notificationsEnabled: state.notificationsEnabled,
    volume: state.volume,
  }),
  () => {
    useAppStore.getState().saveToStorage();
  }
);
