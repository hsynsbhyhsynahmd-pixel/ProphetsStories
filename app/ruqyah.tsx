import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Audio } from 'expo-av';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AudioManager } from './audioManager';
import { audioProtectionManager } from './audioProtection';
import { RUQYAH_AUDIO, RUQYAH_TEXT } from './ruqyahData';

export default function RuqyahScreen() {
  const [activeTab, setActiveTab] = useState<'audio' | 'text'>('audio');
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
    if (!audioProtectionManager.canPlayAudio('ruqyah')) {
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
      
      const audioUrl = getSafeUrl(RUQYAH_AUDIO[index].url);
      
      // بدء التشغيل والحماية
      audioProtectionManager.startPlaying('ruqyah');
      
      // التشغيل عن طريق العسكري مباشرة
      await AudioManager.play(audioUrl, (s) => setStatus(s));

      // عرض إشعار التشغيل الصوتي
      await AudioNotificationManager.showAudioNotification({
        audioType: 'ruqyah',
        title: RUQYAH_AUDIO[index].sheikh,
        sheikh: 'الرقية الشرعية',
        isPlaying: true,
        currentIndex: index,
        totalItems: RUQYAH_AUDIO.length
      });

      setLoading(false);
      setViewMode('player');
    } catch (e) {
      setLoading(false);
      audioProtectionManager.stopAllAudio();
      await AudioNotificationManager.dismissAudioNotification();
      Alert.alert("تنبيه", "تأكد من اتصال الإنترنت وحاول مرة أخرى.");
    }
  }

  const togglePlayPause = async () => {
    if (status?.isPlaying) {
      await AudioManager.pause();
      // تحديث الإشعار إلى حالة مؤقوف
      await AudioNotificationManager.updateAudioNotification({
        audioType: 'ruqyah',
        title: RUQYAH_AUDIO[currentIndex]?.sheikh,
        sheikh: 'الرقية الشرعية',
        isPlaying: false,
        currentIndex: currentIndex,
        totalItems: RUQYAH_AUDIO.length
      });
    } else {
      await AudioManager.resume();
      // تحديث الإشعار إلى حالة تشغيل
      await AudioNotificationManager.updateAudioNotification({
        audioType: 'ruqyah',
        title: RUQYAH_AUDIO[currentIndex]?.sheikh,
        sheikh: 'الرقية الشرعية',
        isPlaying: true,
        currentIndex: currentIndex,
        totalItems: RUQYAH_AUDIO.length
      });
    }
  };

  const handleNext = () => playAudio((currentIndex + 1) % RUQYAH_AUDIO.length);
  const handlePrev = () => playAudio((currentIndex - 1 + RUQYAH_AUDIO.length) % RUQYAH_AUDIO.length);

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
           <Text style={styles.headerTitle}>يقين الإيمان - الرقية</Text>
        </View>

        <View style={styles.playerContent}>
          <View style={styles.discOuter}>
             <Image source={require('../assets/icon.png')} style={styles.discImage} />
             {loading && <View style={styles.loadingOverlay}><ActivityIndicator size="large" color="#10b981" /></View>}
          </View>
          
          <Text style={styles.playingTitle}>{RUQYAH_AUDIO[currentIndex]?.sheikh}</Text>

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

      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tab, activeTab === 'text' && styles.activeTab]} onPress={() => setActiveTab('text')}><Text style={styles.tabTxt}>قراءة</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'audio' && styles.activeTab]} onPress={() => setActiveTab('audio')}><Text style={styles.tabTxt}>استماع</Text></TouchableOpacity>
      </View>

      {activeTab === 'audio' ? (
        <FlatList 
          data={RUQYAH_AUDIO} 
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
                <Text style={styles.cardTxt} numberOfLines={1}>{item.sheikh}</Text>
                <Text style={{color: '#94a3b8', fontSize: 12, textAlign: 'right'}}>
                  {currentIndex === index ? (status?.isPlaying ? "شغال الآن..." : "متوقف مؤقتاً") : "اضغط للاستماع"}
                </Text>
              </View>
            </TouchableOpacity>
          )} 
        />
      ) : (
        <ScrollView contentContainerStyle={{paddingBottom: 20}}>
          {RUQYAH_TEXT.map((item) => (
            <View key={item.id} style={styles.textCard}>
              <Text style={styles.textTitle}>{item.title}</Text>
              <Text style={styles.textBody}>{item.text}</Text>
              <View style={styles.repeatsBox}><Text style={styles.repeatsTxt}>كررها {item.repeats} مرات</Text></View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row-reverse', padding: 20, backgroundColor: '#1e293b', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  tabBar: { flexDirection: 'row-reverse', margin: 15, backgroundColor: '#1e293b', borderRadius: 12, padding: 5 },
  tab: { flex: 1, padding: 12, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#10b981' },
  tabTxt: { color: '#fff', fontWeight: 'bold' },
  card: { flexDirection: 'row-reverse', backgroundColor: '#1e293b', padding: 18, marginHorizontal: 15, marginBottom: 12, borderRadius: 15, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  cardTxt: { color: '#fff', fontSize: 16, textAlign: 'right', fontWeight: 'bold' },
  textCard: { backgroundColor: '#1e293b', margin: 15, padding: 20, borderRadius: 15, borderWidth: 1, borderColor: '#334155' },
  textTitle: { color: '#10b981', fontSize: 20, fontWeight: 'bold', textAlign: 'right', marginBottom: 10 },
  textBody: { color: '#e2e8f0', fontSize: 22, textAlign: 'center', lineHeight: 42 },
  repeatsBox: { marginTop: 15, alignSelf: 'flex-start', backgroundColor: '#334155', padding: 5, borderRadius: 8 },
  repeatsTxt: { color: '#10b981', fontSize: 13, fontWeight: 'bold' },
  playerContent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  discOuter: { width: 220, height: 220, borderRadius: 110, borderWidth: 5, borderColor: '#10b981', overflow: 'hidden', marginBottom: 30, elevation: 15, justifyContent: 'center', alignItems: 'center' },
  discImage: { width: '100%', height: '100%' },
  loadingOverlay: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.5)', width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  playingTitle: { color: '#fff', fontSize: 18, textAlign: 'center', marginBottom: 30, fontWeight: 'bold', paddingHorizontal: 10 },
  slider: { width: '100%', height: 40 },
  timeInfo: { flexDirection: 'row', justifyContent: 'space-between', width: '95%', marginBottom: 30 },
  controlsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', width: '100%', marginTop: 20 },
  playBtnLarge: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center' }
});