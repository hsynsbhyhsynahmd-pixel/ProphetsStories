import { Audio } from 'expo-av';
import { NotificationManager } from './notificationManager';

export class AudioManager {
  static globalSound: Audio.Sound | null = null;
  static currentUrl: string | null = null;
  static isProcessing: boolean = false;
  static currentSurahName: string = '';
  static currentSheikhName: string = '';
  static currentSurahId: number = 0;
  static currentSheikh: any = null;
  static isMuted: boolean = false;
  static savedPosition: number = 0;

  static onNext?: () => void;
  static onPrev?: () => void;
  static onToggle?: () => void;

  static async stopAll() {
    if (this.globalSound) {
      try {
        const status: any = await this.globalSound.getStatusAsync();
        if (status.isLoaded) {
          this.savedPosition = status.positionMillis || 0;
        }
        await this.globalSound.stopAsync();
      } catch (e) {
        console.log("خطأ أثناء الإيقاف:", e);
      }
      this.globalSound = null;
      this.currentUrl = null;
      this.currentSurahName = '';
      this.currentSheikhName = '';
      await NotificationManager.dismissQuranPlayerNotification();
    }
  }

  static async play(url: string, onPlaybackStatusUpdate?: (status: any) => void, surahName?: string, sheikhName?: string, surahId?: number, sheikh?: any) {
    if (this.isProcessing) {
      console.log("تم منع التداخل.. جاري تحميل ملف آخر بالفعل!");
      return null;
    }

    this.isProcessing = true;

    try {
      if (this.currentUrl === url && this.globalSound) {
        console.log("نفس الملف - نرجع من المكان المحفوظ:", this.savedPosition);
        await this.globalSound.playAsync();
        if (this.savedPosition > 0) {
          await this.globalSound.setPositionAsync(this.savedPosition);
        }
        if (surahName && sheikhName) {
          this.currentSurahName = surahName;
          this.currentSheikhName = sheikhName;
          this.currentSurahId = surahId || 0;
          this.currentSheikh = sheikh || null;
          await NotificationManager.showQuranPlayerNotification(surahName, sheikhName, true);
        }
        this.isProcessing = false;
        return this.globalSound;
      }

      await this.stopAll();

      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true, progressUpdateIntervalMillis: 200 },
        onPlaybackStatusUpdate
      );

      this.globalSound = sound;
      this.currentUrl = url;
      this.savedPosition = 0;
      
      if (surahName && sheikhName) {
        this.currentSurahName = surahName;
        this.currentSheikhName = sheikhName;
        this.currentSurahId = surahId || 0;
        this.currentSheikh = sheikh || null;
        await NotificationManager.showQuranPlayerNotification(surahName, sheikhName, true);
      }
      
      return sound;
    } catch (error) {
      console.log("Audio Create Error:", error);
      throw error;
    } finally {
      this.isProcessing = false;
    }
  }

  static async pause() {
    if (this.globalSound) {
      try {
        const status: any = await this.globalSound.getStatusAsync();
        if (status.isLoaded) {
          this.savedPosition = status.positionMillis || 0;
        }
        await this.globalSound.pauseAsync();
        if (this.currentSurahName) {
          await NotificationManager.updateQuranPlayerNotification(this.currentSurahName, this.currentSheikhName, false);
        }
      } catch (e) {
        console.log("خطأ في الإيقاف المؤقت:", e);
      }
    }
  }

  static async resume() {
    if (this.globalSound) {
      try {
        await this.globalSound.playAsync();
        if (this.savedPosition > 0) {
          await this.globalSound.setPositionAsync(this.savedPosition);
        }
        if (this.currentSurahName) {
          await NotificationManager.updateQuranPlayerNotification(this.currentSurahName, this.currentSheikhName, true);
        }
      } catch (e) {
        console.log("خطأ في الاستئناف:", e);
      }
    }
  }

  static async seekTo(milliseconds: number) {
    if (this.globalSound) {
      try {
        await this.globalSound.setPositionAsync(milliseconds);
        this.savedPosition = milliseconds;
      } catch (e) {
        console.log("خطأ في التحرك للمكان:", e);
      }
    }
  }

  static async getPosition(): Promise<number> {
    if (this.globalSound) {
      try {
        const status: any = await this.globalSound.getStatusAsync();
        return status.isLoaded ? (status.positionMillis || 0) : 0;
      } catch (e) {
        return 0;
      }
    }
    return 0;
  }

  static async getDuration(): Promise<number> {
    if (this.globalSound) {
      try {
        const status: any = await this.globalSound.getStatusAsync();
        return status.isLoaded ? (status.durationMillis || 0) : 0;
      } catch (e) {
        return 0;
      }
    }
    return 0;
  }

  static isLoaded(): boolean {
    return this.globalSound !== null;
  }

  static async setVolume(volume: number) {
    if (this.globalSound) {
      await this.globalSound.setVolumeAsync(volume);
    }
  }

  static async toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.globalSound) {
      await this.globalSound.setVolumeAsync(this.isMuted ? 0 : 1);
    }
    return this.isMuted;
  }

  static async mute() {
    this.isMuted = true;
    if (this.globalSound) {
      await this.globalSound.setVolumeAsync(0);
    }
  }

  static async unmute() {
    this.isMuted = false;
    if (this.globalSound) {
      await this.globalSound.setVolumeAsync(1);
    }
  }

  static getSound() {
    return this.globalSound;
  }

  static getCurrentSource() {
    return this.currentUrl;
  }

  static getCurrentInfo() {
    return {
      surahName: this.currentSurahName,
      sheikhName: this.currentSheikhName,
      isPlaying: this.globalSound !== null
    };
  }
}
