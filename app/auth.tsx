import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Audio } from 'expo-av';

// استيراد البيانات من الملف اللي جنبه في فولدر app
import { RUQYAH_TEXT, RUQYAH_AUDIO } from './ruqyahData';

export default function RuqyahScreen() {
  const [activeTab, setActiveTab] = useState<'text' | 'audio'>('text');
  const [filter, setFilter] = useState('الكل');
  
  // حالات مشغل الصوت
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState<string | null>(null);

  // تنظيف الذاكرة وإغلاق الصوت عند الخروج من الصفحة
  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  // دالة التحكم في تشغيل وإيقاف الصوت
  const handlePlayAudio = async (id: string, url: string) => {
    try {
      if (playingId === id && sound) {
        await sound.pauseAsync();
        setPlayingId(null);
        return;
      }

      setIsLoadingAudio(id);

      if (sound) {
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true }
      );

      setSound(newSound);
      setPlayingId(id);
      setIsLoadingAudio(null);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingId(null);
        }
      });

    } catch (error) {
      console.log('Error playing audio', error);
      setIsLoadingAudio(null);
      alert('حدث خطأ في تحميل الملف الصوتي، تأكد من اتصالك بالإنترنت.');
    }
  };

  const filteredTextData = filter === 'الكل' 
    ? RUQYAH_TEXT 
    : RUQYAH_TEXT.filter(item => item.category === filter);

  return (
    <LinearGradient colors={['#0f172a', '#1e1b4b']} style={styles.full}>
      <SafeAreaView style={styles.safe}>
        
        {/* 🌟 الهيدر العلوي 🌟 */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>الرقية الشرعية</Text>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="shield-check-outline" size={28} color="#10b981" />
          </View>
        </View>

        {/* 🌟 أزرار التبديل 🌟 */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'audio' && styles.activeTab]} 
            onPress={() => setActiveTab('audio')}
          >
            <Ionicons name="headset" size={20} color={activeTab === 'audio' ? '#FFF' : '#94a3b8'} style={{marginLeft: 8}} />
            <Text style={[styles.tabText, activeTab === 'audio' && styles.activeTabText]}>مكتبة الصوتيات</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'text' && styles.activeTab]} 
            onPress={() => setActiveTab('text')}
          >
            <Ionicons name="book-open" size={20} color={activeTab === 'text' ? '#FFF' : '#94a3b8'} style={{marginLeft: 8}} />
            <Text style={[styles.tabText, activeTab === 'text' && styles.activeTabText]}>الرقية المكتوبة</Text>
          </TouchableOpacity>
        </View>

        {/* واجهة الرقية المكتوبة */}
        {activeTab === 'text' && (
          <>
            <View style={styles.filterRow}>
              {['الكل', 'قرآن', 'سنة'].map((cat) => (
                <TouchableOpacity 
                  key={cat}
                  style={[styles.filterBtn, filter === cat && styles.activeFilter]} 
                  onPress={() => setFilter(cat)}
                >
                  <Text style={[styles.filterText, filter === cat && styles.activeFilterText]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
              {filteredTextData.map((item) => (
                <View key={item.id} style={styles.textCard}>
                  <View style={styles.cardTop}>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.badgeTxt}>{item.category}</Text>
                    </View>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                  </View>
                  <Text style={styles.cardContent}>{item.text}</Text>
                  <View style={styles.cardBottom}>
                    <View style={styles.repeatBox}>
                      <MaterialCommunityIcons name="replay" size={16} color="#fbbf24" />
                      <Text style={styles.repeatTxt}>كررها {item.repeats} مرات</Text>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {/* واجهة مكتبة الصوتيات */}
        {activeTab === 'audio' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            
            <View style={styles.infoBox}>
              <MaterialCommunityIcons name="music-circle-outline" size={40} color="#6366f1" />
              <Text style={styles.infoText}>استمع للرقية الشرعية بأصوات كبار المشايخ للحفظ والتحصين.</Text>
            </View>

            {RUQYAH_AUDIO.map((item) => (
              <View key={item.id} style={styles.audioCard}>
                <View style={styles.audioMeta}>
                  <Text style={styles.sheikhName}>{item.sheikhName}</Text>
                  <Text style={styles.audioDesc}>{item.duration}</Text>
                </View>

                <TouchableOpacity 
                  style={[styles.playBtn, playingId === item.id && styles.playingBtn]} 
                  onPress={() => handlePlayAudio(item.id, item.url)}
                >
                  {isLoadingAudio === item.id ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Ionicons 
                      name={playingId === item.id ? "pause" : "play"} 
                      size={26} 
                      color="#FFF" 
                    />
                  )}
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  safe: { flex: 1 },
  headerRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  headerIcon: { width: 45, alignItems: 'center' },

  tabContainer: { flexDirection: 'row-reverse', backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 20, borderRadius: 20, padding: 5, marginBottom: 20 },
  tabBtn: { flex: 1, flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', paddingVertical: 12, borderRadius: 15 },
  activeTab: { backgroundColor: '#4f46e5' },
  tabText: { color: '#94a3b8', fontSize: 16, fontWeight: 'bold' },
  activeTabText: { color: '#FFF' },

  filterRow: { flexDirection: 'row-reverse', justifyContent: 'center', marginBottom: 15 },
  filterBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 5 },
  activeFilter: { backgroundColor: 'rgba(79, 70, 229, 0.2)', borderWidth: 1, borderColor: '#4f46e5' },
  filterText: { color: '#94a3b8', fontWeight: 'bold' },
  activeFilterText: { color: '#4f46e5' },

  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  
  textCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 25, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  cardTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  categoryBadge: { backgroundColor: 'rgba(16, 185, 129, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeTxt: { color: '#10b981', fontSize: 12, fontWeight: 'bold' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  cardContent: { fontSize: 19, color: '#e2e8f0', textAlign: 'center', lineHeight: 35, marginBottom: 15 },
  cardBottom: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 15, alignItems: 'flex-end' },
  repeatBox: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: 'rgba(251, 191, 36, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  repeatTxt: { color: '#fbbf24', fontSize: 13, fontWeight: 'bold', marginRight: 5 },

  infoBox: { alignItems: 'center', backgroundColor: 'rgba(79, 70, 229, 0.1)', padding: 20, borderRadius: 20, marginBottom: 20 },
  infoText: { color: '#a5b4fc', textAlign: 'center', fontSize: 14, marginTop: 10 },
  audioCard: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', padding: 15, borderRadius: 22, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  audioMeta: { flex: 1, marginRight: 15 },
  sheikhName: { color: '#FFF', fontSize: 18, fontWeight: 'bold', textAlign: 'right' },
  audioDesc: { color: '#94a3b8', fontSize: 13, textAlign: 'right', marginTop: 3 },
  playBtn: { width: 55, height: 55, borderRadius: 20, backgroundColor: '#4f46e5', justifyContent: 'center', alignItems: 'center' },
  playingBtn: { backgroundColor: '#ef4444' }
});