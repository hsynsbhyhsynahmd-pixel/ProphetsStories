import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, StatusBar, Dimensions, Image } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

// 1. المكتبة الذكية (تم التعرف على القصص ووضع أسماء الأنبياء وأغلفة للفيديو)
const LOCAL_STORIES = [
  { 
    id: '1', title: 'بداية الخلق وقصة آدم', desc: 'الحلقة 1 - أبو البشر', 
    video: require('../assets/videos/stories/quran_stories_series_1_how_creation_bega.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1584285404554-469b7636ce78?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '2', title: 'قصة قابيل وهابيل', desc: 'الحلقة 2 - أول جريمة في الأرض', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_2_the_s.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '3', title: 'قصة نبي الله نوح', desc: 'الحلقة 3 - الطوفان العظيم', 
    video: require('../assets/videos/stories/quran_stories_series_3_the_story_of_gods.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1608222351212-18fe0ec7b13b?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '4', title: 'قصة نبي الله هود', desc: 'الحلقة 4 - قوم عاد', 
    video: require('../assets/videos/stories/series_of_quran_stories_4_the_complete_s.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1584285404554-469b7636ce78?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '5', title: 'قصة نبي الله صالح', desc: 'الحلقة 5 - ناقة الله', 
    video: require('../assets/videos/stories/quran_stories_series_5_the_story_of_gods.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '6', title: 'قصة خليل الله إبراهيم', desc: 'الحلقة 6 - بناء الكعبة', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_6_the_s.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1608222351212-18fe0ec7b13b?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '7', title: 'قصة نبي الله لوط', desc: 'الحلقة 7 - القرى المقلوبة', 
    video: require('../assets/videos/stories/quran_stories_series_7_the_complete_stor.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1584285404554-469b7636ce78?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '8', title: 'قصة نبي الله شعيب', desc: 'الحلقة 8 - خطيب الأنبياء', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_8_the_s.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '9', title: 'قصة نبي الله أيوب', desc: 'الحلقة 9 - الصبر الجميل', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_9_the_s.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1608222351212-18fe0ec7b13b?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '10', title: 'قصة نبي الله موسى', desc: 'الحلقة 10 - فرعون وقوم مدين', 
    video: require('../assets/videos/stories/quran_stories_series_10_the_story_of_mos.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1584285404554-469b7636ce78?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '11', title: 'قصة نبي الله موسى (ج2)', desc: 'الحلقة 11 - شق البحر', 
    video: require('../assets/videos/stories/quran_stories_series_11_the_story_of_mos.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '12', title: 'قصة نبي الله داود', desc: 'الحلقة 12 - طالوت وجالوت', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_12_the_.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1608222351212-18fe0ec7b13b?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '13', title: 'قصة نبي الله سليمان', desc: 'الحلقة 13 - ملك لا ينبغي لأحد', 
    video: require('../assets/videos/stories/quran_stories_series_13_the_story_of_god.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1584285404554-469b7636ce78?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '14', title: 'قصة نبي الله يونس', desc: 'الحلقة 14 - في بطن الحوت', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_14_the_.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '15', title: 'قصة زكريا ويحيى', desc: 'الحلقة 15 - الكفالة والدعاء', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_15_solo.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1608222351212-18fe0ec7b13b?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '16', title: 'قصة السيدة مريم', desc: 'الحلقة 16 - البتول العذراء', 
    video: require('../assets/videos/stories/series_of_stories_from_the_quran_16_the_.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1584285404554-469b7636ce78?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  },
  { 
    id: '17', title: 'قصة نبي الله عيسى', desc: 'الحلقة 17 - المسيح والمعجزات', 
    video: require('../assets/videos/stories/quran_stories_series_17_jesus_and_the_mi.mp4'), 
    thumbnail: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?auto=format&fit=crop&w=200&q=80',
    duration: 'شاهد الآن' 
  }
];

export default function StoriesScreen() {
  const [activeStory, setActiveStory] = useState(LOCAL_STORIES[0]);

  const player = useVideoPlayer(LOCAL_STORIES[0].video, player => {
    player.loop = false;
  });

  const playStory = (story: any) => {
    setActiveStory(story);
    player.replace(story.video);
    player.play();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      <SafeAreaView style={styles.safeArea}>
        {/* 🎬 قسم مشغل الفيديو */}
        <View style={styles.videoContainer}>
          <VideoView
            style={styles.video}
            player={player}
            allowsFullscreen
            allowsPictureInPicture
            nativeControls={true}
          />
        </View>

        {/* 📝 معلومات القصة النشطة */}
        <View style={styles.nowPlayingInfo}>
          <Text style={styles.nowPlayingTitle}>{activeStory.title}</Text>
          <Text style={styles.nowPlayingDesc}>{activeStory.desc}</Text>
        </View>

        {/* 📚 قائمة القصص (الواجهة الجديدة بالصور) */}
        <LinearGradient colors={['#F5F7FA', '#E2E8F0']} style={styles.playlistContainer}>
          <View style={styles.playlistHeader}>
            <Text style={styles.playlistTitle}>قصص الأنبياء 📺</Text>
            <Text style={styles.playlistCount}>{LOCAL_STORIES.length} حلقات</Text>
          </View>

          <FlatList
            data={LOCAL_STORIES}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[
                  styles.storyCard, 
                  activeStory.id === item.id && styles.activeStoryCard
                ]}
                onPress={() => playStory(item)}
                activeOpacity={0.8}
              >
                {/* غلاف الفيديو (Thumbnail) */}
                <View style={styles.thumbnailContainer}>
                  <Image source={{ uri: item.thumbnail }} style={styles.thumbnailImage} />
                  {/* زرار البلاي فوق الصورة */}
                  <View style={styles.playOverlay}>
                    <Ionicons 
                      name={activeStory.id === item.id ? "pause-circle" : "play-circle"} 
                      size={28} 
                      color="#FFF" 
                    />
                  </View>
                </View>
                
                {/* بيانات القصة */}
                <View style={styles.storyInfo}>
                  <Text style={[styles.storyTitle, activeStory.id === item.id && { color: '#007BFF' }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.storyDesc}>{item.desc}</Text>
                  
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>{item.duration}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        </LinearGradient>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  safeArea: { flex: 1 },
  
  videoContainer: {
    width: '100%',
    height: Dimensions.get('window').width * (9 / 16),
    backgroundColor: '#000',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  video: { flex: 1 },
  
  nowPlayingInfo: { padding: 20, backgroundColor: '#0f172a' },
  nowPlayingTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 5, textAlign: 'right' },
  nowPlayingDesc: { color: '#94a3b8', fontSize: 14, textAlign: 'right' },
  
  playlistContainer: { flex: 1, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 20, paddingTop: 20 },
  playlistHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  playlistTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  playlistCount: { fontSize: 14, color: '#64748b', backgroundColor: '#e2e8f0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  
  storyCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: 'transparent'
  },
  activeStoryCard: { borderColor: '#007BFF', backgroundColor: '#F0F7FF' },
  
  // تنسيق صورة الغلاف
  thumbnailContainer: {
    width: 80,
    height: 80,
    borderRadius: 15,
    overflow: 'hidden',
    marginLeft: 15,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center'
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    position: 'absolute'
  },
  playOverlay: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  storyInfo: { flex: 1, alignItems: 'flex-end', justifyContent: 'center' },
  storyTitle: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginBottom: 6, textAlign: 'right' },
  storyDesc: { fontSize: 13, color: '#64748b', marginBottom: 8, textAlign: 'right' },
  
  durationBadge: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-end' },
  durationText: { fontSize: 11, color: '#64748b', fontWeight: 'bold' }
});