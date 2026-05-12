import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';

class AudioManager {
  private static instance: AudioManager;
  private sound: Audio.Sound | null = null;
  private currentSource: any = null;

  private constructor() {}

  static getInstance() {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  async play(source: any, onStatusUpdate: (status: any) => void) {
    if (this.sound) {
      try {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
      } catch (e) {
        console.log("Cleanup error");
      }
      this.sound = null;
    }

    try {
      // 🚦 تفعيل وضع الصوت للعمل في الخلفية (Background Audio)
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
        interruptionModeIOS: InterruptionModeIOS.DoNotMix,
        playThroughEarpieceAndroid: false,
      });

      const audioSource = typeof source === 'string' ? { uri: source } : source;

      const { sound: newSound } = await Audio.Sound.createAsync(
        audioSource,
        { shouldPlay: true },
        onStatusUpdate
      );

      this.sound = newSound;
      this.currentSource = source;
      return newSound;
    } catch (error) {
      console.log("Audio Error:", error);
      return null;
    }
  }

  async pause() {
    if (this.sound) await this.sound.pauseAsync();
  }

  async resume() {
    if (this.sound) await this.sound.playAsync();
  }

  async stop() {
    if (this.sound) {
      await this.sound.stopAsync();
      await this.sound.unloadAsync();
      this.sound = null;
      this.currentSource = null;
    }
  }

  getSound() { return this.sound; }
  getCurrentSource() { return this.currentSource; }
}

export default AudioManager.getInstance();