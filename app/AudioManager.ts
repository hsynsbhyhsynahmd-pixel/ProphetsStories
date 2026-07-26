import { Audio } from 'expo-av';
import { NotificationManager } from './notificationManager';

export class AudioManager {
  static globalSound: Audio.Sound | null = null;
  static currentUrl: string | null = null;
  static isProcessing: boolean = false; // 🔒 القفل الحديد لمنع الدوس المزدوج
  static currentSurahName: string = '';
  static currentSheikhName: string = '';

  static async stopAll() {
    if (this.globalSound) {
      try {
        await this.globalSound.stopAsync();
        await this.globalSound.unloadAsync();
      } catch (e) {
        console.log("خطأ أثناء الإيقاف:", e);
      }
      this.globalSound = null;
      this.currentUrl = null;
      // إزالة إشعار المشغل
      await NotificationManager.dismissQuranPlayerNotification();
    }
  }

  // الدالة دي هتشغل كل حاجة في التطبيق (قرآن، رقية، خطب)
  static async play(url: string, onPlaybackStatusUpdate?: (status: any) => void, surahName?: string, sheikhName?: string) {
    // 🚦 لو دوست مرتين بسرعة، العسكري هيطرد الدوسة التانية فوراً!
    if (this.isProcessing) {
      console.log("تم منع التداخل.. جاري تحميل ملف آخر بالفعل!");
      return null;
    }

    this.isProcessing = true; // قفلنا الباب

    try {
      await this.stopAll(); // نقتل أي صوت قديم في التطبيق كله

      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true, progressUpdateIntervalMillis: 500 },
        onPlaybackStatusUpdate
      );

      this.globalSound = sound;
      this.currentUrl = url;
      
      // إذا كان هناك اسم سورة، نعرض إشعار المشغل
      if (surahName && sheikhName) {
        this.currentSurahName = surahName;
        this.currentSheikhName = sheikhName;
        await NotificationManager.showQuranPlayerNotification(surahName, sheikhName);
      }
      
      return sound;
    } catch (error) {
      console.log("Audio Create Error:", error);
      throw error;
    } finally {
      this.isProcessing = false; // نفتح الباب تاني بعد ما الصوت يشتغل
    }
  }

  static async pause() {
    if (this.globalSound) {
      await this.globalSound.pauseAsync();
      if (this.currentSurahName) {
        await NotificationManager.updateQuranPlayerNotification(this.currentSurahName, false);
      }
    }
  }

  static async resume() {
    if (this.globalSound) {
      await this.globalSound.playAsync();
      if (this.currentSurahName) {
        await NotificationManager.updateQuranPlayerNotification(this.currentSurahName, true);
      }
    }
  }

  static getSound() {
    return this.globalSound;
  }

  static getCurrentSource() {
    return this.currentUrl;
  }
}