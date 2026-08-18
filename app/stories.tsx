import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AudioManager } from './audioManager';
import { audioProtectionManager } from './audioProtection';
import { STORIES_DATA } from './storiesData';

export default function StoriesScreen() {
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [isBuffering, setIsBuffering] = useState(false); // ✅ حالة التحميل

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });

    // تنظيف الصوت عند مغادرة الشاشة
    return () => {
      audioProtectionManager.stopAllAudio();
      AudioNotificationManager.dismissAudioNotification();
    };
  }, []);

  // 🚀 إعداد مشغل الفيديو مع مراقبة حالة التحميل
  const player = useVideoPlayer(activeVideoUrl, (p) => {
    if (activeVideoUrl) {
      p.play();
    }
  });

  // ✅ إضافة مستمع (Listener) عشان نعرف الفيديو بدأ ولا لسه بيحمل
  useEffect(() => {
    const subscription = player.addListener('statusChange', (payload) => {
      if (payload.status === 'readyToPlay') {
        setIsBuffering(false); // الفيديو جاهز، اخفي علامة التحميل
      }
    });
    return () => subscription.remove();
  }, [player]);

  const playVideo = async (url: string) => {
    await AudioManager.stopAll();
    audioProtectionManager.stopAllAudio();
    audioProtectionManager.startPlaying('stories');
    setIsBuffering(true);
    setActiveVideoUrl(url);

    // عرض إشعار التشغيل الصوتي
    const storyTitle = STORIES_DATA.find(s => s.url === url)?.title || 'قصة';
    const storyIndex = STORIES_DATA.findIndex(s => s.url === url);
    
    await AudioNotificationManager.showAudioNotification({
      audioType: 'stories',
      title: storyTitle,
      sheikh: 'قصص الأنبياء',
      isPlaying: true,
      currentIndex: storyIndex >= 0 ? storyIndex : 0,
      totalItems: STORIES_DATA.length
    });
  };

  const closeVideo = () => {
    if (player) player.pause();
    audioProtectionManager.stopAllAudio();
    AudioNotificationManager.dismissAudioNotification();
    setActiveVideoUrl(null);
    setIsBuffering(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => {
          audioProtectionManager.stopAllAudio();
          router.back();
        }}>
          <Ionicons name="arrow-forward" size={30} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>قصص الأنبياء (فيديو)</Text>
      </View>

      {/* منطقة عرض الفيديو */}
      {activeVideoUrl && (
        <View style={styles.videoContainer}>
          <VideoView
            style={styles.videoPlayer}
            player={player}
            showsFullscreenButton={true}
            nativeControls={true}
          />
          
          {/* ✅ شريط أو دائرة التحميل تظهر فوق الفيديو */}
          {isBuffering && (
            <View style={styles.loaderOverlay}>
              <ActivityIndicator size="large" color="#10b981" />
              <Text style={styles.loaderText}>جاري تحميل القصة...</Text>
            </View>
          )}

          <TouchableOpacity style={styles.closeVideo} onPress={closeVideo}>
            <Ionicons name="close-circle" size={35} color="#ef4444" />
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={STORIES_DATA}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 15 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => playVideo(item.url)}>
            <View style={styles.playIconBox}>
              <Ionicons name="play-circle" size={40} color="#10b981" />
            </View>
            <Text style={styles.cardTxt}>{item.title}</Text>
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
  
  videoContainer: { width: '100%', height: 250, backgroundColor: '#000', position: 'relative', justifyContent: 'center', alignItems: 'center' },
  videoPlayer: { width: '100%', height: '100%' },
  
  // ✅ تنسيق غطاء التحميل
  loaderOverlay: { 
    position: 'absolute', 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    width: '100%', 
    height: '100%', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  loaderText: { color: '#fff', marginTop: 10, fontSize: 14, fontWeight: 'bold' },

  closeVideo: { position: 'absolute', top: 10, right: 10, zIndex: 10 },
  card: { flexDirection: 'row-reverse', backgroundColor: '#1e293b', padding: 15, borderRadius: 15, marginBottom: 15, alignItems: 'center' },
  playIconBox: { marginLeft: 15 },
  cardTxt: { color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'right', flex: 1 }
});