import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';
import axios from 'axios';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, Modal, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, ToastAndroid, TouchableOpacity, View } from 'react-native';

// ✅ استدعاء عسكري المرور بالطريقة الصحيحة
import { AudioManager } from '../audioManager';
import { audioProtectionManager } from '../audioProtection';

const { height } = Dimensions.get('window');

// ✅ إجمالي عدد سور القرآن
const TOTAL_SURAH_COUNT = 114;

let globalCurrentSheikh = { id: 'afs', name: 'مشاري العفاسي', server: 'https://server8.mp3quran.net/afs/' };

export default function SurahScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const scrollRef = useRef<ScrollView>(null);
  const scrollOffsetRef = useRef(0); 
  const ayahLayouts = useRef<{[key: number]: number}>({}); 
  const isUserDragging = useRef(false); 
  const requestRef = useRef<number | undefined>(undefined);
  const autoScrollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const [surahData, setSurahData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isReaderMode, setIsReaderMode] = useState(false);
  const [viewMode, setViewMode] = useState<'text' | 'mushaf'>('text');
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(3);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [playerVisible, setPlayerVisible] = useState(true); // ✅ تم رفع السرعة الافتراضية
  const isAutoScrollingRef = useRef(isAutoScrolling);
  const scrollSpeedRef = useRef(scrollSpeed);

  const [savedAyah, setSavedAyah] = useState<number | null>(null);
  const [tafsirData, setTafsirData] = useState<any>(null);
  const [selectedAyahTafsir, setSelectedAyahTafsir] = useState<any>(null);
  const [showTafsirModal, setShowTafsirModal] = useState(false);

  const [reciters, setReciters] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSheikh, setSelectedSheikh] = useState<any>(globalCurrentSheikh); 
  const [showReciterModal, setShowReciterModal] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [favoriteSheikh, setFavoriteSheikh] = useState<string | null>(null);

  // ✅ SeekBar state
  const [currentPosition, setCurrentPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const progressUpdateRef = useRef<NodeJS.Timeout | null>(null);

  // ✅ حساب أرقام السور
  const currentSurahNumber = parseInt(String(id)) || 1;
  const hasPrevious = currentSurahNumber > 1;
  const hasNext = currentSurahNumber < TOTAL_SURAH_COUNT;

  // فحص هل هذه السورة هي التي تعمل الآن؟
  const paddedId = String(id).padStart(3, '0');
  const isThisSurahActive = isPlaying && typeof AudioManager.getCurrentSource() === 'string' && AudioManager.getCurrentSource()?.includes(paddedId);

  useEffect(() => {
    isAutoScrollingRef.current = isAutoScrolling;
    scrollSpeedRef.current = scrollSpeed;
  }, [isAutoScrolling, scrollSpeed]);

  useEffect(() => {
    initSurah();
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (autoScrollIntervalRef.current) clearInterval(autoScrollIntervalRef.current);
      // تنظيف عند مغادرة الصفحة
      audioProtectionManager.stopAllAudio();
      AudioNotificationManager.dismissAudioNotification();
    };
  }, [id]);

  const initSurah = async () => {
    setLoading(true);
    await Promise.all([loadSurah(), loadReciters(), loadTafsir(), checkBookmark(), loadFavoriteSheikh()]);
    
    const currentSound = AudioManager.getSound();
    if (currentSound) {
      const status: any = await currentSound.getStatusAsync();
      if (status.isLoaded) {
        setIsPlaying(status.isPlaying);
        setCurrentPosition(status.positionMillis || 0);
        setDuration(status.durationMillis || 0);
        startProgressUpdates();
      }
    }
    setSelectedSheikh(globalCurrentSheikh);

    // إعداد مستمعي الإشعارات
    const unsubscribe = AudioNotificationManager.setupAudioNotificationListeners({
      onNext: goToNextSurah,
      onPrevious: goToPreviousSurah,
      onTogglePlayPause: togglePlayback,
      onDismiss: () => AudioManager.stopAll()
    });

    // تسجيل مقابض أزرار الإشعارات
    AudioManager.onNext = goToNextSurah;
    AudioManager.onPrev = goToPreviousSurah;
    AudioManager.onToggle = togglePlayback;
  };

  // ✅ تحديث شريط التقدم
  const startProgressUpdates = () => {
    if (progressUpdateRef.current) clearInterval(progressUpdateRef.current);
    progressUpdateRef.current = setInterval(async () => {
      if (!isSeeking) {
        const pos = await AudioManager.getPosition();
        const dur = await AudioManager.getDuration();
        setCurrentPosition(pos);
        setDuration(dur);
      }
    }, 500);
  };

  const stopProgressUpdates = () => {
    if (progressUpdateRef.current) {
      clearInterval(progressUpdateRef.current);
      progressUpdateRef.current = null;
    }
  };

  const onSeek = async (value: number) => {
    setIsSeeking(true);
    setCurrentPosition(value);
  };

  const onSeekComplete = async (value: number) => {
    await AudioManager.seekTo(value);
    setIsSeeking(false);
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const loadFavoriteSheikh = async () => {
    try {
      const saved = await AsyncStorage.getItem('favorite_sheikh');
      if (saved) setFavoriteSheikh(saved);
    } catch (e) { console.log('خطأ في تحميل الشيخ المفضل:', e); }
  };

  const toggleFavorite = async (sheikhId: string) => {
    try {
      if (favoriteSheikh === sheikhId) {
        await AsyncStorage.removeItem('favorite_sheikh');
        setFavoriteSheikh(null);
        notify("تمت إزالة الشيخ من المفضلة");
      } else {
        await AsyncStorage.setItem('favorite_sheikh', sheikhId);
        setFavoriteSheikh(sheikhId);
        notify("تم إضافة الشيخ للمفضلة ⭐");
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) { notify("خطأ في العملية"); }
  };

  const loadSurah = async () => {
    try {
      const res = await axios.get(`https://api.alquran.cloud/v1/surah/${id}`);
      setSurahData(res.data.data);
      setLoading(false);
    } catch (e) { setLoading(false); }
  };

  const loadTafsir = async () => {
    try {
      const res = await axios.get(`https://api.alquran.cloud/v1/surah/${id}/ar.jalalayn`);
      setTafsirData(res.data.data);
    } catch (e) { console.log(e); }
  };

  const loadReciters = async () => {
    try {
      const res = await axios.get('https://mp3quran.net/api/v3/reciters');
      let list: any[] = [];
      const currentSurah = parseInt(String(id)); 
      res.data.reciters.forEach((r: any) => {
        if (r.moshaf) {
            r.moshaf.forEach((m: any) => {
                let hasSurah = false;
                if (m.suras) {
                    const surasList = m.suras.split(',').map((s: string) => parseInt(s.trim()));
                    if (surasList.includes(currentSurah)) hasSurah = true;
                } else { hasSurah = true; }
                if (hasSurah) {
                    list.push({ 
                        id: `${r.id}_${m.id}`, 
                        name: `${r.name} - ${m.name}`, 
                        server: String(m.server).endsWith('/') ? m.server : m.server + '/' 
                    });
                }
            });
        }
      });
      setReciters(list);
    } catch (e) { console.log("Error loading reciters:", e); }
  };

  const checkBookmark = async () => {
    try {
      const saved = await AsyncStorage.getItem(`surah_${id}_bookmark`);
      if (saved && saved !== "null") setSavedAyah(parseInt(saved));
      else setSavedAyah(null);
    } catch (e) {}
  };

  const notify = (msg: string) => {
    if (Platform.OS === 'android') ToastAndroid.show(msg, ToastAndroid.SHORT);
  };

  const toggleBookmark = async (ayah: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const existingData = await AsyncStorage.getItem('global_bookmarks');
      let bookmarksArray = existingData ? JSON.parse(existingData) : [];
      const ayahId = `${id}_${ayah.numberInSurah}`;

      if (savedAyah === ayah.numberInSurah) {
        bookmarksArray = bookmarksArray.filter((item: any) => item.id !== ayahId);
        await AsyncStorage.removeItem(`surah_${id}_bookmark`);
        setSavedAyah(null);
        notify("تمت الإزالة من الأرشيف");
      } else {
        const newEntry = { id: ayahId, surahId: id, surahName: surahData.name, ayahNumber: ayah.numberInSurah, text: ayah.text };
        bookmarksArray.push(newEntry);
        await AsyncStorage.setItem(`surah_${id}_bookmark`, ayah.numberInSurah.toString());
        setSavedAyah(ayah.numberInSurah);
        notify("تم الحفظ في الأرشيف");
      }
      await AsyncStorage.setItem('global_bookmarks', JSON.stringify(bookmarksArray));
    } catch (e) { notify("خطأ في عملية الحفظ"); }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
      setCurrentPosition(status.positionMillis || 0);
      setDuration(status.durationMillis || 0);
      if (status.isPlaying && !progressUpdateRef.current) {
        startProgressUpdates();
      } else if (!status.isPlaying) {
        stopProgressUpdates();
      }
      if (status.didJustFinish) {
        setIsPlaying(false);
        stopProgressUpdates();
      }
    }
  };

  const playAudio = async (sheikh: any) => {
    try {
      // التحقق من إمكانية التشغيل
      if (!audioProtectionManager.canPlayAudio('quran')) {
        Alert.alert('تنبيه', 'لا يمكن تشغيل صوتين في نفس الوقت');
        return;
      }

      setIsBuffering(true);
      const rawUrl = `${sheikh.server.replace('http://', 'https://')}${paddedId}.mp3`;
      const audioUrl = encodeURI(rawUrl.trim()); 
      
      // بدء التشغيل والحماية
      audioProtectionManager.startPlaying('quran');
      
      await AudioManager.play(audioUrl, onPlaybackStatusUpdate, surahData?.name, sheikh.name, currentSurahNumber, sheikh);
      
      // عرض إشعار التشغيل الصوتي
      await AudioNotificationManager.showAudioNotification({
        audioType: 'quran',
        title: surahData?.name,
        sheikh: sheikh.name,
        isPlaying: true,
        currentIndex: currentSurahNumber,
        totalItems: TOTAL_SURAH_COUNT
      });
      
      setIsPlaying(true);
      startProgressUpdates();
    } catch (e: any) { 
        console.log("Play Error:", e);
        audioProtectionManager.stopAllAudio();
        await AudioNotificationManager.dismissAudioNotification();
        notify("الملف غير متوفر حالياً.");
        setIsPlaying(false); 
    } finally { setIsBuffering(false); }
  };

  // ✅ دالة المعاينة للاستماع للشيخ قبل الاختيار
  const previewAudio = async (sheikh: any) => {
    try {
      notify("جاري تشغيل المعاينة...");
      const rawUrl = `${sheikh.server.replace('http://', 'https://')}${paddedId}.mp3`;
      const audioUrl = encodeURI(rawUrl.trim()); 
      await AudioManager.play(audioUrl, onPlaybackStatusUpdate, surahData?.name, sheikh.name);
    } catch (e) {
      notify("تعذر تشغيل المعاينة.");
    }
  };

  const togglePlayback = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!isThisSurahActive) {
        playAudio(selectedSheikh);
        return;
    }
    isPlaying ? await AudioManager.pause() : await AudioManager.resume();
  };

  // ✅ التمرير التلقائي باستخدام setInterval للحصول على سرعة أعلى
  const scrollStep = () => {
    if (!isAutoScrollingRef.current) return;
    if (scrollRef.current && !isUserDragging.current) {
      scrollOffsetRef.current += (scrollSpeedRef.current * 1.5); // ✅ زيادة السرعة
      scrollRef.current.scrollTo({ y: scrollOffsetRef.current, animated: false });
    }
    // استخدام setInterval بدلاً من requestAnimationFrame للتشغيل الأسرع
  };

  useEffect(() => {
    if (isAutoScrolling) {
      // ✅ سرعة أعلى للتمرير التلقائي
      autoScrollIntervalRef.current = setInterval(scrollStep, 50); // كل 50ms
    } else {
      if (autoScrollIntervalRef.current) clearInterval(autoScrollIntervalRef.current);
    }
    
    return () => {
      if (autoScrollIntervalRef.current) clearInterval(autoScrollIntervalRef.current);
    };
  }, [isAutoScrolling]);

  // ✅ الانتقال للسورة السابقة
  const goToPreviousSurah = () => {
    if (hasPrevious) {
      const prevId = currentSurahNumber - 1;
      router.replace(`/surah/${prevId}`);
    }
  };

  // ✅ الانتقال للسورة التالية
  const goToNextSurah = () => {
    if (hasNext) {
      const nextId = currentSurahNumber + 1;
      router.replace(`/surah/${nextId}`);
    }
  };

  const theme = isDarkMode ? darkStyles : lightStyles;

  if (loading) return (
    <View style={[styles.loading, theme.bg]}><ActivityIndicator size="large" color="#11998e" /></View>
  );

  return (
    <View style={[styles.container, theme.bg]}>
      <StatusBar barStyle="light-content" backgroundColor="#11998e" translucent={false} />
      
      {/* ✅ الرأس مع أزرار التنقل بين السور */}
      {headerVisible && <LinearGradient colors={['#11998e', '#38ef7d']} style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.navButtonsContainer}>
            <TouchableOpacity 
              onPress={goToPreviousSurah} 
              style={[styles.navBtn, !hasPrevious && styles.navBtnDisabled]}
              disabled={!hasPrevious}
            >
              <Ionicons name="chevron-back" size={26} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.surahNumber}>{currentSurahNumber} / {TOTAL_SURAH_COUNT}</Text>
            <TouchableOpacity 
              onPress={goToNextSurah} 
              style={[styles.navBtn, !hasNext && styles.navBtnDisabled]}
              disabled={!hasNext}
            >
              <Ionicons name="chevron-forward" size={26} color="#FFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.headerTitleBox}>
            <Text style={styles.surahName}>{surahData?.name}</Text>
            {savedAyah && (
              <TouchableOpacity onPress={() => scrollRef.current?.scrollTo({y: ayahLayouts.current[savedAyah]-100, animated: true})} style={styles.bookmarkBadge}>
                  <Ionicons name="bookmark" size={14} color="#FFD700" />
                  <Text style={styles.bookmarkBadgeText}>العلامة ({savedAyah})</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.headerIconsRow}>
              <TouchableOpacity onPress={() => setIsDarkMode(!isDarkMode)} style={styles.headerBtn}>
                  <Ionicons name={isDarkMode ? "sunny" : "moon"} size={20} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setIsReaderMode(!isReaderMode)} style={[styles.headerBtn, isReaderMode && {backgroundColor: '#FFF'}]}>
                  <Ionicons name="book-outline" size={20} color={isReaderMode ? "#11998e" : "#FFF"} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setViewMode(viewMode === 'mushaf' ? 'text' : 'mushaf')} style={[styles.headerBtn, viewMode === 'mushaf' && {backgroundColor: '#FFF'}]}>
                  <Ionicons name={viewMode === 'mushaf' ? "document-text" : "layers-outline"} size={20} color={viewMode === 'mushaf' ? "#11998e" : "#FFF"} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                  <Ionicons name="arrow-forward" size={20} color="#FFF" />
              </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>}
      <TouchableOpacity onPress={() => setHeaderVisible(!headerVisible)} style={styles.headerToggle}>
        <Ionicons name={headerVisible ? "chevron-up" : "chevron-down"} size={16} color="#11998e" />
      </TouchableOpacity>

      {isReaderMode && (
          <View style={[styles.scrollPanel, theme.card]}>
              <Text style={[styles.panelText, theme.text]}>تمرير تلقائي:</Text>
              <TouchableOpacity onPress={() => setIsAutoScrolling(!isAutoScrolling)} style={styles.playScrollBtn}>
                  <Ionicons name={isAutoScrolling ? "pause" : "play"} size={20} color="#FFF" />
              </TouchableOpacity>
              <View style={styles.speedBox}>
                  <TouchableOpacity onPress={() => setScrollSpeed(Math.max(1, scrollSpeed-1))} style={[styles.speedBtn, theme.bg]}><Text style={styles.speedColor}>-</Text></TouchableOpacity>
                  <Text style={[styles.speedText, theme.text]}>{scrollSpeed}</Text>
                  <TouchableOpacity onPress={() => setScrollSpeed(Math.min(10, scrollSpeed+1))} style={[styles.speedBtn, theme.bg]}><Text style={styles.speedColor}>+</Text></TouchableOpacity>
              </View>
          </View>
      )}

      <ScrollView ref={scrollRef} onScrollBeginDrag={() => { isUserDragging.current = true; }} onScrollEndDrag={() => { isUserDragging.current = false; }} scrollEventThrottle={16} contentContainerStyle={styles.textContainer} showsVerticalScrollIndicator={false}>
        {viewMode === 'mushaf' ? (
          <View style={[styles.mushafPage, isDarkMode ? styles.mushafPageDark : styles.mushafPageLight]}>
            <View style={styles.mushafOrnament}>
              <Text style={styles.mushafSurahTitle}>{surahData?.name}</Text>
              <Text style={styles.mushafMeta}>{surahData?.numberOfAyahs} آية</Text>
            </View>
            {surahData?.number !== 1 && surahData?.number !== 9 && (
              <Text style={[styles.mushafBasmala, isDarkMode && styles.mushafTextDark]}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
            )}
            <Text style={[styles.mushafFlowText, isDarkMode && styles.mushafTextDark]}>
              {surahData?.ayahs?.map((ayah: any, index: number) => {
                let txt = ayah.text;
                if (index === 0 && surahData.number !== 1 && txt.startsWith('بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ')) {
                  txt = txt.replace('بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ', '');
                }
                return txt + ` ﴿${ayah.numberInSurah}﴾ `;
              }).join('')}
            </Text>
            <View style={styles.mushafFooter} />
          </View>
        ) : (
          <>
            {surahData?.number !== 1 && surahData?.number !== 9 && (
              <Text style={[styles.basmala, theme.text]}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
            )}
            {surahData?.ayahs?.map((ayah: any, index: number) => {
              const isSaved = savedAyah === ayah.numberInSurah;
              let txt = ayah.text;
              if (index === 0 && surahData.number !== 1 && txt.startsWith('بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ')) txt = txt.replace('بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ', '');
              return (
                <View key={ayah.number} onLayout={(e) => { ayahLayouts.current[ayah.numberInSurah] = e.nativeEvent.layout.y; }} style={[styles.ayahCard, theme.card, isSaved && styles.savedAyah]}>
                  <View style={styles.ayahHeader}>
                    <View style={styles.ayahBadge}><Text style={styles.ayahBadgeText}>{ayah.numberInSurah}</Text></View>
                    <View style={{flexDirection:'row-reverse', gap: 18}}>
                        <TouchableOpacity onPress={() => { setSelectedAyahTafsir(tafsirData?.ayahs[index]); setShowTafsirModal(true); }}>
                            <MaterialCommunityIcons name="book-open-page-variant" size={26} color="#11998e" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => toggleBookmark(ayah)}>
                            <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={26} color={isSaved ? "#FFD700" : "#BDC3C7"} />
                        </TouchableOpacity>
                    </View>
                  </View>
                  <Text style={[styles.ayahText, theme.text, isSaved && {color:'#11998e'}]}>{txt}</Text>
                </View>
              );
            })}
          </>
        )}
        <View style={{height: playerVisible ? 140 : 30}} />
      </ScrollView>

      <TouchableOpacity onPress={() => setPlayerVisible(!playerVisible)} style={[styles.playerToggle, !playerVisible && styles.playerToggleDown]}>
        <Ionicons name={playerVisible ? "chevron-down" : "chevron-up"} size={16} color="#11998e" />
      </TouchableOpacity>
      {!isReaderMode && playerVisible && (
        <LinearGradient colors={['#0a6b62', '#11998e']} style={styles.playerBar}>
            <View style={styles.playerControls}>
                <TouchableOpacity onPress={goToPreviousSurah} style={styles.playerBtn} disabled={!hasPrevious}>
                    <Ionicons name="play-skip-back" size={22} color={!hasPrevious ? "rgba(255,255,255,0.35)" : "#FFF"} />
                </TouchableOpacity>
                <TouchableOpacity onPress={togglePlayback} style={styles.playBtn}>
                    {isBuffering ? <ActivityIndicator color="#11998e" /> : <Ionicons name={isPlaying && isThisSurahActive ? "pause" : "play"} size={34} color="#11998e" />}
                </TouchableOpacity>
                <TouchableOpacity onPress={goToNextSurah} style={styles.playerBtn} disabled={!hasNext}>
                    <Ionicons name="play-skip-forward" size={22} color={!hasNext ? "rgba(255,255,255,0.35)" : "#FFF"} />
                </TouchableOpacity>
            </View>
            
            <View style={styles.playerInfo}>
                <TouchableOpacity onPress={() => setShowReciterModal(true)}>
                    <Text style={styles.playerSheikh} numberOfLines={1}>{selectedSheikh.name}</Text>
                    <Text style={styles.playerSurah}>{isThisSurahActive && isPlaying ? "جارٍ التلاوة..." : "اضغط للاستماع"}</Text>
                </TouchableOpacity>
                
                {(duration > 0 || isThisSurahActive) && (
                    <View style={styles.seekBarContainer}>
                        <Text style={styles.timeText}>{formatTime(currentPosition)}</Text>
                        <Slider
                            style={styles.seekBar}
                            minimumValue={0}
                            maximumValue={duration || 1}
                            value={currentPosition}
                            onValueChange={onSeek}
                            onSlidingComplete={onSeekComplete}
                            minimumTrackTintColor="#38ef7d"
                            maximumTrackTintColor="rgba(255,255,255,0.25)"
                            thumbTintColor="#FFF"
                        />
                        <Text style={styles.timeText}>{formatTime(duration)}</Text>
                    </View>
                )}
            </View>
        </LinearGradient>
      )}

      {/* مودال القراء بعد التعديل لإضافة زر الاستماع */}
      <Modal visible={showReciterModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, theme.modal]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, theme.text]}>المكتبة الصوتية</Text>
              <TouchableOpacity onPress={() => setShowReciterModal(false)}><Ionicons name="close-circle" size={32} color="#E74C3C" /></TouchableOpacity>
            </View>
            
            {/* شريط البحث */}
            <View style={styles.searchBox}>
              <Ionicons name="search" size={20} color="#95A5A6" style={styles.searchIconModal} />
              <TextInput
                style={[styles.searchInputModal, theme.text]}
                placeholder="ابحث عن الشيخ المفضل..."
                placeholderTextColor="#95A5A6"
                textAlign="right"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <FlatList 
              data={reciters.filter(r => r.name.includes(searchQuery))} 
              keyExtractor={(item, index) => index.toString()} 
              renderItem={({item}) => {
                const isFavorite = favoriteSheikh === item.id;
                return (
                  <View style={[styles.reciterItem, theme.border]}>
                    <View style={styles.actionButtonsRow}>
                      <TouchableOpacity 
                        onPress={() => { 
                          globalCurrentSheikh = item; 
                          setSelectedSheikh(item); 
                          setShowReciterModal(false); 
                          playAudio(item); 
                        }} 
                        style={styles.useSheikhBtn}
                      >
                        <Text style={styles.useSheikhText}>اختيار</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={() => previewAudio(item)} 
                        style={styles.previewSheikhBtn}
                      >
                        <Ionicons name="headset" size={16} color="#FFF" style={{marginLeft: 4}}/>
                        <Text style={styles.useSheikhText}>استماع</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={() => toggleFavorite(item.id)} 
                        style={styles.favoriteBtn}
                      >
                        <Ionicons 
                          name={isFavorite ? "star" : "star-outline"} 
                          size={20} 
                          color={isFavorite ? "#FFD700" : "#95A5A6"} 
                        />
                      </TouchableOpacity>
                    </View>
                    <Text style={[styles.reciterName, theme.text]}>{item.name}</Text>
                  </View>
                );
              }} 
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showTafsirModal} transparent>
        <View style={styles.modalCenter}>
          <View style={[styles.tafsirBox, theme.card]}>
            <Text style={styles.tafsirHeader}>التفسير (الجلالين)</Text>
            <ScrollView><Text style={[styles.tafsirText, theme.text]}>{selectedAyahTafsir?.text}</Text></ScrollView>
            <TouchableOpacity style={styles.closeTafsirBtn} onPress={() => setShowTafsirModal(false)}><Text style={styles.closeTafsirTxt}>إغلاق</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }, loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // ✅ رأس مع أزرار التنقل - محسّن
  header: { paddingHorizontal: 16, paddingTop: 40, paddingBottom: 16, borderBottomLeftRadius: 35, borderBottomRightRadius: 35, elevation: 12 },
  
  // ✅ أزرار التنقل بين السور - محسّنة
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 12 },
  headerIconsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 10 },
  navButtonsContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' },
  navBtn: { width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.28)', borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  navBtnDisabled: { opacity: 0.3 },
  surahNumber: { color: '#FFF', fontSize: 14, fontWeight: '700', marginHorizontal: 4, backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14, textAlign: 'center', minWidth: 70 },
  
  headerBtn: { width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.28)', borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  headerTitleBox: { flex: 1, alignItems: 'center', marginHorizontal: 8, justifyContent: 'center' }, 
  headerIcons: { flexDirection: 'row', gap: 12 },
  surahName: { fontSize: 22, fontWeight: '700', color: '#FFF', textAlign: 'center' },
  bookmarkBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.25)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginTop: 8 },
  bookmarkBadgeText: { color: '#FFD700', fontSize: 12, fontWeight: '600' },
  
  // ✅ شريط التمرير التلقائي
  scrollPanel: { flexDirection: 'row-reverse', alignItems: 'center', padding: 12, marginHorizontal: 20, borderRadius: 20, marginTop: 15, elevation: 5, justifyContent: 'space-between' },
  panelText: { fontSize: 15, fontWeight: 'bold' }, 
  playScrollBtn: { backgroundColor: '#11998e', padding: 12, borderRadius: 14 },
  speedBox: { flexDirection: 'row', alignItems: 'center', gap: 15 }, 
  speedText: { fontSize: 14, fontWeight: 'bold' },
  speedBtn: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#DDD' },
  speedColor: { color: '#11998e', fontWeight: 'bold', fontSize: 18 }, 
  
  textContainer: { padding: 15 },
  mushafPage: { borderRadius: 8, padding: 20, borderWidth: 2, minHeight: 400, marginBottom: 10 },
  mushafPageLight: { backgroundColor: '#FDF6E3', borderColor: '#C4A35A' },
  mushafPageDark: { backgroundColor: '#1A1810', borderColor: '#5C4D2E' },
  mushafOrnament: { alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#C4A35A', paddingBottom: 14, marginBottom: 18 },
  mushafSurahTitle: { fontSize: 26, fontWeight: 'bold', color: '#11998e', textAlign: 'center' },
  mushafMeta: { fontSize: 13, color: '#8B7355', marginTop: 4 },
  mushafBasmala: { fontSize: 22, textAlign: 'center', marginBottom: 20, color: '#2C3E50', fontWeight: 'bold' },
  mushafFlowText: { fontSize: 26, lineHeight: 58, textAlign: 'justify', color: '#1A1A1A', fontWeight: '600' },
  mushafTextDark: { color: '#E8DCC8' },
  mushafFooter: { height: 24, borderTopWidth: 1, borderTopColor: '#C4A35A', marginTop: 20 },
  basmala: { fontSize: 28, textAlign: 'center', marginVertical: 25, fontWeight: 'bold' },
  ayahCard: { padding: 22, borderRadius: 25, marginBottom: 18, elevation: 4 },
  savedAyah: { borderLeftWidth: 6, borderLeftColor: '#FFD700', backgroundColor: 'rgba(255, 215, 0, 0.06)' },
  ayahHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  ayahBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(17,153,142,0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#11998e' },
  ayahBadgeText: { fontSize: 15, fontWeight: 'bold', color: '#11998e' },
  ayahText: { fontSize: 26, lineHeight: 52, textAlign: 'right', fontWeight: 'bold' },
  
  headerToggle: { alignSelf: 'center', backgroundColor: '#FFF', width: 48, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', elevation: 6, zIndex: 50, borderWidth: 1, borderColor: 'rgba(17,153,142,0.35)', marginVertical: 2 },
  playerToggle: { position: 'absolute', bottom: 110, alignSelf: 'center', left: '46%', backgroundColor: '#FFF', width: 48, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', elevation: 8, zIndex: 100, borderWidth: 1, borderColor: 'rgba(17,153,142,0.35)' },
  playerToggleDown: { bottom: 12 },
  playerBar: { position: 'absolute', bottom: 22, left: 16, right: 16, minHeight: 95, borderRadius: 30, flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, elevation: 22, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  playerControls: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  playerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  playerInfo: { flex: 1, paddingRight: 15, alignItems: 'flex-end' }, 
  playerSheikh: { fontSize: 15, fontWeight: 'bold', color: '#FFF' }, 
  playerSurah: { fontSize: 11, color: '#38ef7d', fontWeight: 'bold', marginTop: 2 },
  playBtn: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginHorizontal: 6 },
  
  seekBarContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  seekBar: { flex: 1, marginHorizontal: 8 },
  timeText: { fontSize: 10, color: 'rgba(255,255,255,0.7)', minWidth: 35 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' }, 
  modalCenter: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '100%', height: height * 0.85, borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 25 },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, 
  modalTitle: { fontSize: 19, fontWeight: 'bold' },
  
  // شريط البحث في المودال
  searchBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.1)', 
    borderRadius: 15, 
    paddingHorizontal: 15, 
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  },
  searchIconModal: { marginRight: 10 },
  searchInputModal: { 
    flex: 1, 
    height: 45, 
    fontSize: 15 
  },
  
  reciterItem: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 0.8 },
  reciterName: { fontSize: 16, flex: 1, textAlign: 'right', marginRight: 15, lineHeight: 22 },
  
  // تنسيق أزرار المكتبة الصوتية الجديد
  actionButtonsRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  useSheikhBtn: { backgroundColor: '#11998e', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10 }, 
  previewSheikhBtn: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#f59e0b', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  favoriteBtn: { backgroundColor: 'rgba(255, 215, 0, 0.2)', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255, 215, 0, 0.4)' },
  useSheikhText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  
  tafsirBox: { width: '88%', maxHeight: '70%', borderRadius: 35, padding: 25, elevation: 25 },
  tafsirHeader: { fontSize: 20, fontWeight: 'bold', color: '#11998e', textAlign: 'center', borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 15 },
  tafsirText: { fontSize: 20, lineHeight: 38, textAlign: 'right', marginTop: 10 },
  closeTafsirBtn: { backgroundColor: '#11998e', padding: 15, borderRadius: 20, marginTop: 20 }, 
  closeTafsirTxt: { color: '#FFF', textAlign: 'center', fontWeight: 'bold', fontSize: 17 }
});

const lightStyles = { bg: { backgroundColor: '#F4F7F6' }, card: { backgroundColor: '#FFF' }, text: { color: '#2C3E50' }, player: { backgroundColor: '#FFF' }, modal: { backgroundColor: '#FFF' }, border: { borderBottomColor: '#EEE' } };
const darkStyles = { bg: { backgroundColor: '#121212' }, card: { backgroundColor: '#1E1E1E' }, text: { color: '#E0E0E0' }, player: { backgroundColor: '#1E1E1E' }, modal: { backgroundColor: '#1A1A1A' }, border: { borderBottomColor: '#333' } };