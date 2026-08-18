import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Audio } from 'expo-av';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AudioManager } from './audioManager';
import { audioProtectionManager } from './audioProtection';
import { LESSONS_DATA } from './lessonsData';

export default function LessonsScreen() {
  const [viewMode, setViewMode] = useState<'list' | 'player'>('list');
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    // إعداد مستمعي الإشعارات
    const unsubscribe = AudioNotificationManager.setupAudioNotificationListeners({
      onNext: handleNext,
      onPrevious: handlePrev,
      onTogglePlayPause: togglePlayPause,
      onDismiss: () => AudioManager.stopAll()
    });

    // تنظيف عند مغادرة الصفحة
    return () => {
      audioProtectionManager.stopAllAudio();
      AudioNotificationManager.dismissAudioNotification();
      unsubscribe?.();
    };
  }, []);

  const getSafeUrl = (url: string) => encodeURI(url);

  async function playAudio(index: number) {
    // التحقق من إمكانية التشغيل
    if (!audioProtectionManager.canPlayAudio('khutbah')) {
      Alert.alert('تنبيه', 'لا يمكن تشغيل صوتين في نفس الوقت');
      return;
    }

    if (currentIndex === index && AudioManager.globalSound) {
        setViewMode('player');
        return;
    }

    try {
      setLoading(true);
      setCurrentIndex(index);
      
      const audioUrl = getSafeUrl(LESSONS_DATA[index].url);
      
      // بدء التشغيل والحماية
      audioProtectionManager.startPlaying('khutbah');
      
      // التشغيل عن طريق العسكري مباشرة
      await AudioManager.play(audioUrl, (s) => setStatus(s));

      // عرض إشعار التشغيل الصوتي
      await AudioNotificationManager.showAudioNotification({
        audioType: 'khutbah',
        title: LESSONS_DATA[index].title,
        sheikh: 'يقين الإيمان',
        isPlaying: true,
        currentIndex: index,
        totalItems: LESSONS_DATA.length
      });

      setLoading(false);
      setViewMode('player');
    } catch (e) {
      setLoading(false);
      audioProtectionManager.stopAllAudio();
      await AudioNotificationManager.dismissAudioNotification();
      Alert.alert("تنبيه", "تأكد من استقرار الإنترنت وحاول مجدداً.");
    }
  }

  const togglePlayPause = async () => {
    if (status?.isPlaying) {
      await AudioManager.pause();
      // تحديث الإشعار إلى حالة مؤقوف
      await AudioNotificationManager.updateAudioNotification({
        audioType: 'khutbah',
        title: LESSONS_DATA[currentIndex]?.title,
        sheikh: 'يقين الإيمان',
        isPlaying: false,
        currentIndex: currentIndex,
        totalItems: LESSONS_DATA.length
      });
    } else {
      await AudioManager.resume();
      // تحديث الإشعار إلى حالة تشغيل
      await AudioNotificationManager.updateAudioNotification({
        audioType: 'khutbah',
        title: LESSONS_DATA[currentIndex]?.title,
        sheikh: 'يقين الإيمان',
        isPlaying: true,
        currentIndex: currentIndex,
        totalItems: LESSONS_DATA.length
      });
    }
  };

  const handleNext = () => playAudio((currentIndex + 1) % LESSONS_DATA.length);
  const handlePrev = () => playAudio((currentIndex - 1 + LESSONS_DATA.length) % LESSONS_DATA.length);

  const formatTime = (ms: number) => {
    if (!ms) return "00:00";
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (viewMode === 'player') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
           <TouchableOpacity onPress={() => setViewMode('list')}><Ionicons name="chevron-down" size={35} color="#fff" /></TouchableOpacity>
           <Text style={styles.headerTitle}>يقين الإيمان - الدروس</Text>
        </View>

        <View style={styles.playerContent}>
          <View style={styles.discOuter}>
             <Image source={require('../assets/icon.png')} style={styles.discImage} />
             {loading && <View style={styles.loadingOverlay}><ActivityIndicator size="large" color="#10b981" /></View>}
          </View>
          
          <Text style={styles.playingTitle}>{LESSONS_DATA[currentIndex]?.title}</Text>

          <Slider 
            style={styles.slider} 
            minimumValue={0} 
            maximumValue={status?.durationMillis || 1} 
            value={status?.positionMillis || 0} 
            minimumTrackTintColor="#10b981" 
            onSlidingComplete={async(v) => await AudioManager.globalSound?.setPositionAsync(v)}
          />

          <View style={styles.timeInfo}>
            <Text style={{color: '#94a3b8'}}>{formatTime(status?.positionMillis)}</Text>
            <Text style={{color: '#94a3b8'}}>{formatTime(status?.durationMillis)}</Text>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity onPress={handlePrev} disabled={loading}><Ionicons name="play-skip-back" size={45} color={loading ? "#475569" : "#fff"} /></TouchableOpacity>
            <TouchableOpacity style={styles.playBtnLarge} onPress={togglePlayPause} disabled={loading}>
               <Ionicons name={status?.isPlaying ? "pause" : "play"} size={50} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNext} disabled={loading}><Ionicons name="play-skip-forward" size={45} color={loading ? "#475569" : "#fff"} /></TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-forward" size={30} color="#fff" /></TouchableOpacity>
        <Text style={styles.headerTitle}>يقين الإيمان</Text>
      </View>

      <FlatList 
        data={LESSONS_DATA} 
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <TouchableOpacity 
            style={[styles.card, currentIndex === index && {borderColor: '#10b981', borderWidth: 1}]} 
            onPress={() => playAudio(index)}
          >
            {loading && currentIndex === index ? (
                <ActivityIndicator color="#10b981" size="small" />
            ) : (
                <MaterialCommunityIcons name={currentIndex === index && status?.isPlaying ? "pause-circle" : "play-circle"} size={35} color="#10b981" />
            )}
            <View style={{flex: 1, marginRight: 15}}>
              <Text style={styles.cardTxt} numberOfLines={2}>{item.title}</Text>
              <Text style={{color: '#94a3b8', fontSize: 12, textAlign: 'right'}}>
                {currentIndex === index ? (status?.isPlaying ? "شغال الآن..." : "متوقف مؤقتاً") : "اضغط للاستماع"}
              </Text>
            </View>
          </TouchableOpacity>
        )} 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row-reverse', padding: 20, backgroundColor: '#1e293b', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  card: { flexDirection: 'row-reverse', backgroundColor: '#1e293b', padding: 18, marginHorizontal: 15, marginBottom: 12, borderRadius: 15, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  cardTxt: { color: '#fff', fontSize: 16, textAlign: 'right', fontWeight: 'bold' },
  playerContent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  discOuter: { width: 220, height: 220, borderRadius: 110, borderWidth: 5, borderColor: '#10b981', overflow: 'hidden', marginBottom: 30, elevation: 15, justifyContent: 'center', alignItems: 'center' },
  discImage: { width: '100%', height: '100%' },
  loadingOverlay: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.5)', width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  playingTitle: { color: '#fff', fontSize: 16, textAlign: 'center', marginBottom: 30, fontWeight: 'bold', paddingHorizontal: 20 },
  slider: { width: '100%', height: 40 },
  timeInfo: { flexDirection: 'row', justifyContent: 'space-between', width: '95%', marginBottom: 30 },
  controlsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', width: '100%', marginTop: 20 },
  playBtnLarge: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center' }
});