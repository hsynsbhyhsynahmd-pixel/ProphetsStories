import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ResizeMode, Video } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { audioProtectionManager } from './audioProtection';

const { width } = Dimensions.get('window');

// 🚀 روابط القصص السحابية بعد تحويلها لعناوين عربية
const PROPHET_STORIES = [
  { id: 4, title: 'الحلقة 1: بدء الخلق وقصة سيدنا آدم', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_1_how_creation_bega.mp4' },
  { id: 13, title: 'الحلقة 2: قصة قابيل وهابيل', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_2_the_s.mp4' },
  { id: 5, title: 'الحلقة 3: قصة نبي الله إدريس ونوح', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_3_the_story_of_gods.mp4' },
  { id: 8, title: 'الحلقة 4: القصة الكاملة لسيدنا هود', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_quran_stories_4_the_complete_s.mp4' },
  { id: 6, title: 'الحلقة 5: قصة سيدنا صالح والناقة', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_5_the_story_of_gods.mp4' },
  { id: 14, title: 'الحلقة 6: قصة سيدنا إبراهيم (خليل الله)', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_6_the_s.mp4' },
  { id: 7, title: 'الحلقة 7: قصة سيدنا لوط وإسماعيل', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_7_the_complete_stor.mp4' },
  { id: 15, title: 'الحلقة 8: قصة سيدنا يوسف (الجزء الأول)', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_8_the_s.mp4' },
  { id: 16, title: 'الحلقة 9: قصة سيدنا يوسف (الجزء الثاني)', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_9_the_s.mp4' },
  { id: 0, title: 'الحلقة 10: قصة سيدنا موسى (الجزء الأول)', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_10_the_story_of_mos.mp4' },
  { id: 1, title: 'الحلقة 11: قصة سيدنا موسى (الجزء الثاني)', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_11_the_story_of_mos.mp4' },
  { id: 9, title: 'الحلقة 12: قصة سيدنا موسى (الجزء الثالث)', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_12_the_.mp4' },
  { id: 2, title: 'الحلقة 13: قصة سيدنا أيوب ويونس', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_13_the_story_of_god.mp4' },
  { id: 10, title: 'الحلقة 14: قصة سيدنا داوود', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_14_the_.mp4' },
  { id: 11, title: 'الحلقة 15: قصة سيدنا سليمان', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_15_solo.mp4' },
  { id: 12, title: 'الحلقة 16: قصة زكريا ويحيى', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/series_of_stories_from_the_quran_16_the_.mp4' },
  { id: 3, title: 'الحلقة 17: قصة سيدنا عيسى ومعجزاته', file: 'https://archive.org/download/yaqeen-aleman-videos-2026/quran_stories_series_17_jesus_and_the_mi.mp4' },
];

export default function AudioStoriesScreen() {
  const [currentVideo, setCurrentVideo] = useState(PROPHET_STORIES[0]);
  const videoRef = useRef<Video>(null);
  const [isLoading, setIsLoading] = useState(false);

  // تنظيف الصوت عند مغادرة الشاشة
  useEffect(() => {
    return () => {
      audioProtectionManager.stopAllAudio();
      AudioNotificationManager.dismissAudioNotification();
    };
  }, []);

  const playStory = async (item: any) => {
    // تشغيل الفيديو يعني إيقاف جميع الأصوات الأخرى
    audioProtectionManager.stopAllAudio();
    audioProtectionManager.startPlaying('audio');
    setCurrentVideo(item);
    setIsLoading(true);

    // عرض إشعار التشغيل الصوتي
    await AudioNotificationManager.showAudioNotification({
      audioType: 'audio',
      title: item.title,
      sheikh: 'قصص صوتية',
      isPlaying: true,
      currentIndex: PROPHET_STORIES.indexOf(item),
      totalItems: PROPHET_STORIES.length
    });
  };

  return (
    <LinearGradient colors={['#0f172a', '#1e1b4b']} style={styles.full}>
      <SafeAreaView style={styles.safe}>
        
        {/* 🌟 الهيدر */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {
            audioProtectionManager.stopAllAudio();
            router.back();
          }} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>قصص الأنبياء (فيديو)</Text>
          <MaterialCommunityIcons name="video-vintage" size={28} color="#0284c7" />
        </View>

        {/* 🎬 مشغل الفيديو */}
        <View style={styles.videoContainer}>
          <Video
            ref={videoRef}
            style={styles.video}
            source={{ uri: currentVideo.file }}
            useNativeControls
            resizeMode={ResizeMode.CONTAIN}
            isLooping={false}
            onLoadStart={() => setIsLoading(true)}
            onReadyForDisplay={() => setIsLoading(false)}
            shouldPlay
          />
          {isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#38bdf8" />
            </View>
          )}
          <Text style={styles.nowPlayingTitle}>{currentVideo.title}</Text>
        </View>

        {/* 📜 قائمة القصص */}
        <View style={styles.listContainer}>
          <Text style={styles.listHeader}>اختر القصة:</Text>
          <FlatList
            data={PROPHET_STORIES}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[
                  styles.itemCard, 
                  currentVideo.id === item.id && styles.activeCard
                ]} 
                onPress={() => playStory(item)}
              >
                <View style={styles.itemContent}>
                  <Text style={[
                    styles.itemTitle, 
                    currentVideo.id === item.id && styles.activeText
                  ]}>
                    {item.title}
                  </Text>
                  <MaterialCommunityIcons 
                    name={currentVideo.id === item.id ? "play-circle" : "play-circle-outline"} 
                    size={28} 
                    color={currentVideo.id === item.id ? "#0284c7" : "#94a3b8"} 
                  />
                </View>
              </TouchableOpacity>
            )}
          />
        </View>

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  safe: { flex: 1 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent:'center', alignItems:'center' },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  
  videoContainer: { 
    width: width - 30, 
    alignSelf: 'center', 
    backgroundColor: '#000', 
    borderRadius: 20, 
    overflow: 'hidden',
    marginTop: 10,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(2, 132, 199, 0.3)'
  },
  video: { width: '100%', height: 220 },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, height: 220, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  nowPlayingTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', padding: 15, textAlign: 'center', backgroundColor: '#020617' },

  listContainer: { flex: 1, padding: 20, marginTop: 10 },
  listHeader: { color: '#94a3b8', fontSize: 16, marginBottom: 15, textAlign: 'right' },
  
  itemCard: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    padding: 18, 
    borderRadius: 15, 
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.02)'
  },
  activeCard: { backgroundColor: 'rgba(2, 132, 199, 0.1)', borderColor: '#0284c7' },
  itemContent: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { color: '#cbd5e1', fontSize: 15, fontWeight: 'bold', textAlign: 'right', flex: 1, marginRight: 10 },
  activeText: { color: '#38bdf8' }
});