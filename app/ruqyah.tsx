import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator, Animated, Easing, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Audio } from 'expo-av';
import Slider from '@react-native-community/slider';

// استيراد الداتا وعسكري المرور (تأكد أنهم في نفس الفولدر app)
import { RUQYAH_TEXT, RUQYAH_AUDIO } from './ruqyahData';
import AudioManager from './AudioManager'; 

const formatTime = (millis: number) => {
  if (!millis) return "00:00";
  const totalSeconds = Math.floor(millis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export default function RuqyahScreen() {
  const [activeTab, setActiveTab] = useState<'text' | 'audio'>('text');
  const [filter, setFilter] = useState('الكل');
  
  const [currentTrack, setCurrentTrack] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [position, setPosition] = useState(0); 
  const [duration, setDuration] = useState(0); 
  
  const [isFullPlayerVisible, setIsFullPlayerVisible] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  // إعدادات الصوت للعمل في الخلفية
  useEffect(() => {
    const setupAudioMode = async () => {
      try {
        await Audio.setAudioModeAsync({
          staysActiveInBackground: true,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
      } catch (e) {
        console.log("Error setup AudioMode", e);
      }
    };
    setupAudioMode();
  }, []);

  // أنيميشن الأسطوانة
  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.timing(spinValue, { toValue: 1, duration: 10000, easing: Easing.linear, useNativeDriver: true })
      ).start();
    } else {
      spinValue.stopAnimation();
    }
  }, [isPlaying]);

  // تحديثات الحالة من عسكري المرور
  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis);
      setIsPlaying(status.isPlaying);
      if (status.didJustFinish) {
        setIsPlaying(false);
        setPosition(0);
      }
    }
  };

  const playTrack = async (track: any) => {
    setIsLoadingAudio(true);
    setCurrentTrack(track);
    await AudioManager.play(track.url, onPlaybackStatusUpdate);
    setIsLoadingAudio(false);
  };

  const togglePlayPause = async () => {
    const sound = AudioManager.getSound();
    if (!sound) return;
    if (isPlaying) {
      await AudioManager.pause();
    } else {
      await AudioManager.resume();
    }
  };

  const stopPlayer = async () => {
    await AudioManager.stop();
    setCurrentTrack(null);
    setIsPlaying(false);
    setPosition(0);
    setIsFullPlayerVisible(false);
  };

  const onSliderValueChange = async (value: number) => {
    const sound = AudioManager.getSound();
    if (sound) {
      await sound.setPositionAsync(value);
    }
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const filteredTextData = filter === 'الكل' 
    ? RUQYAH_TEXT : RUQYAH_TEXT.filter(item => item.category === filter);

  return (
    <LinearGradient colors={['#0f172a', '#1e1b4b']} style={styles.full}>
      <SafeAreaView style={styles.safe}>
        
        {/* الهيدر */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>الرقية الشرعية</Text>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="shield-check-outline" size={30} color="#10b981" />
          </View>
        </View>

        {/* التابات */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'audio' && styles.activeTab]} 
            onPress={() => setActiveTab('audio')}
          >
            <Ionicons name="headset" size={20} color={activeTab === 'audio' ? '#FFF' : '#94a3b8'} style={{marginLeft: 8}} />
            <Text style={[styles.tabText, activeTab === 'audio' && styles.activeTabText]}>المكتبة الصوتية</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'text' && styles.activeTab]} 
            onPress={() => setActiveTab('text')}
          >
            <Ionicons name="book-open" size={20} color={activeTab === 'text' ? '#FFF' : '#94a3b8'} style={{marginLeft: 8}} />
            <Text style={[styles.tabText, activeTab === 'text' && styles.activeTabText]}>الرقية المكتوبة</Text>
          </TouchableOpacity>
        </View>

        {/* المحتوى المكتوب */}
        {activeTab === 'text' ? (
          <View style={{flex: 1}}>
            <View style={styles.filterRow}>
              {['الكل', 'قرآن', 'سنة'].map((cat) => (
                <TouchableOpacity key={cat} style={[styles.filterBtn, filter === cat && styles.activeFilter]} onPress={() => setFilter(cat)}>
                  <Text style={[styles.filterText, filter === cat && styles.activeFilterText]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
              {filteredTextData.map((item) => (
                <View key={item.id} style={styles.textCard}>
                  <View style={styles.cardTop}>
                    <View style={styles.categoryBadge}><Text style={styles.badgeTxt}>{item.category}</Text></View>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                  </View>
                  <Text style={styles.cardContent}>{item.text}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, currentTrack && {paddingBottom: 150}]}>
            {RUQYAH_AUDIO.map((item) => (
              <TouchableOpacity key={item.id} style={[styles.audioCard, currentTrack?.id === item.id && styles.activeAudioCard]} onPress={() => playTrack(item)}>
                <View style={styles.iconCircle}>
                  <MaterialCommunityIcons name={currentTrack?.id === item.id ? "headphones" : "play"} size={26} color={currentTrack?.id === item.id ? "#FFF" : "#4f46e5"} />
                </View>
                <View style={styles.audioMeta}>
                  <Text style={styles.sheikhName}>{item.sheikhName}</Text>
                  <Text style={styles.audioDesc}>{item.duration}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* المشغل المصغر */}
        {currentTrack && !isFullPlayerVisible && (
          <View style={styles.musicPlayerContainer}>
            <View style={styles.playerInner}>
              <TouchableOpacity onPress={stopPlayer} style={styles.closePlayer}><Ionicons name="close" size={24} color="#ef4444" /></TouchableOpacity>
              <TouchableOpacity onPress={togglePlayPause} style={styles.playPauseBtn}>
                {isLoadingAudio ? <ActivityIndicator color="#FFF" /> : <Ionicons name={isPlaying ? "pause" : "play"} size={28} color="#FFF" />}
              </TouchableOpacity>
              <View style={styles.playerInfo}>
                <Text style={styles.playerTitle} numberOfLines={1}>{currentTrack.sheikhName}</Text>
                <Text style={styles.playerTime}>{formatTime(position)} / {formatTime(duration)}</Text>
              </View>
              <TouchableOpacity onPress={() => setIsFullPlayerVisible(true)}>
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <MaterialCommunityIcons name="disc" size={35} color="#fbbf24" />
                </Animated.View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* المشغل الكامل */}
        <Modal visible={isFullPlayerVisible} animationType="slide" onRequestClose={() => setIsFullPlayerVisible(false)}>
          <LinearGradient colors={['#020617', '#0f172a']} style={styles.fullPlayerFull}>
            <SafeAreaView style={{flex: 1, padding: 20}}>
              <TouchableOpacity onPress={() => setIsFullPlayerVisible(false)} style={styles.fullCloseBtn}><Ionicons name="chevron-down" size={30} color="#FFF" /></TouchableOpacity>
              <View style={styles.bigDiscContainer}>
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <MaterialCommunityIcons name="disc" size={280} color="#fbbf24" />
                </Animated.View>
                <View style={styles.bigDiscCenter}><FontAwesome5 name="quran" size={40} color="#4f46e5" /></View>
              </View>
              <View style={styles.fullPlayerMeta}>
                <Text style={styles.fullSheikhName}>{currentTrack?.sheikhName}</Text>
                <View style={styles.timeRow}>
                  <Text style={styles.fullTime}>{formatTime(position)}</Text>
                  <Text style={styles.fullTime}>{formatTime(duration)}</Text>
                </View>
              </View>
              <Slider
                style={{width: '100%', height: 40}}
                minimumValue={0}
                maximumValue={duration || 1}
                value={position}
                minimumTrackTintColor="#10b981"
                thumbTintColor="#10b981"
                onSlidingComplete={onSliderValueChange}
              />
              <View style={styles.fullControlsRow}>
                <TouchableOpacity onPress={stopPlayer}><MaterialCommunityIcons name="stop" size={40} color="#ef4444" /></TouchableOpacity>
                <TouchableOpacity onPress={togglePlayPause} style={styles.fullPlayPauseBtn}>
                  <Ionicons name={isPlaying ? "pause" : "play"} size={50} color="#FFF" />
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </LinearGradient>
        </Modal>

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 }, safe: { flex: 1 },
  headerRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  headerIcon: { width: 45, alignItems: 'center' },
  tabContainer: { flexDirection: 'row-reverse', backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 20, borderRadius: 20, padding: 5, marginBottom: 15 },
  tabBtn: { flex: 1, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', paddingVertical: 12, borderRadius: 15 },
  activeTab: { backgroundColor: '#4f46e5' }, tabText: { color: '#94a3b8', fontSize: 16, fontWeight: 'bold' }, activeTabText: { color: '#FFF' },
  filterRow: { flexDirection: 'row-reverse', justifyContent: 'center', marginBottom: 10 },
  filterBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 5 },
  activeFilter: { backgroundColor: 'rgba(79, 70, 229, 0.2)', borderWidth: 1, borderColor: '#4f46e5' }, filterText: { color: '#94a3b8' }, activeFilterText: { color: '#4f46e5' },
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  textCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 20, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  cardTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  categoryBadge: { backgroundColor: 'rgba(16, 185, 129, 0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }, badgeTxt: { color: '#10b981', fontSize: 11 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF' }, cardContent: { fontSize: 18, color: '#e2e8f0', textAlign: 'center', lineHeight: 30 },
  audioCard: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', padding: 15, borderRadius: 20, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  activeAudioCard: { backgroundColor: 'rgba(79, 70, 229, 0.1)', borderColor: '#4f46e5' },
  iconCircle: { width: 45, height: 45, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  audioMeta: { flex: 1, marginRight: 15 }, sheikhName: { color: '#FFF', fontSize: 17, fontWeight: 'bold', textAlign: 'right' }, audioDesc: { color: '#94a3b8', fontSize: 12, textAlign: 'right' },
  musicPlayerContainer: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#0f172a', borderRadius: 25, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', elevation: 10 },
  playerInner: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  playerInfo: { flex: 1, marginLeft: 10 }, playerTitle: { color: '#FFF', fontWeight: 'bold' }, playerTime: { color: '#10b981', fontSize: 11 },
  playPauseBtn: { width: 45, height: 45, borderRadius: 22, backgroundColor: '#4f46e5', justifyContent: 'center', alignItems: 'center', marginLeft: 10 }, closePlayer: { padding: 5 },
  fullPlayerFull: { flex: 1 }, fullCloseBtn: { width: 50, height: 50, justifyContent: 'center' },
  bigDiscContainer: { alignItems: 'center', justifyContent: 'center', height: 350 },
  bigDiscCenter: { position: 'absolute', width: 90, height: 90, borderRadius: 45, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 5, borderColor: '#fbbf24' },
  fullPlayerMeta: { alignItems: 'center', marginBottom: 20 }, fullSheikhName: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 15 }, fullTime: { color: '#94a3b8' },
  fullControlsRow: { flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  fullPlayPauseBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#4f46e5', justifyContent: 'center', alignItems: 'center', marginHorizontal: 30 }
});