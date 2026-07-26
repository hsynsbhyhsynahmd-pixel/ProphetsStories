import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalculationMethod, Coordinates, PrayerTimes } from 'adhan';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AudioManager } from './audioManager';
import { NotificationManager } from './notificationManager';

// 🌐 رابط الإقامة الافتراضي (عبد الباسط)
const DEFAULT_IQAMAH = { uri: 'https://files.catbox.moe/ru4oj6.mp3' };

// 🌐 قائمة المشايخ بالروابط المباشرة
const LOCAL_LIBRARY = [
  { id: '1', sheikh: 'عبد الباسط عبد الصمد', name: 'أذان خاشع', adhan: { uri: 'https://files.catbox.moe/05ld6o.mp3' }, iqamah: { uri: 'https://files.catbox.moe/ru4oj6.mp3' } },
  { id: '2', sheikh: 'ياسر الدوسري', name: 'أذان الحرم', adhan: { uri: 'https://files.catbox.moe/sgja0x.mp3' }, iqamah: { uri: 'https://files.catbox.moe/kdhamo.mp3' } },
  { id: '3', sheikh: 'ناصر القطامي', name: 'أداء مميز', adhan: { uri: 'https://files.catbox.moe/579ul0.mp3' }, iqamah: { uri: 'https://files.catbox.moe/2mgeu4.mp3' } },
  { id: '4', sheikh: 'مشاري العفاسي', name: 'أذان العصر', adhan: { uri: 'https://files.catbox.moe/rhn5h8.mp3' }, iqamah: { uri: 'https://files.catbox.moe/21hb1b.mp3' } },
  { id: '5', sheikh: 'علي ملا', name: 'مؤذن الحرم المكي', adhan: { uri: 'https://files.catbox.moe/q675rm.mp3' }, iqamah: { uri: 'https://files.catbox.moe/ia4338.mp3' } },
  { id: '6', sheikh: 'محمد قصاص', name: 'المسجد النبوي', adhan: { uri: 'https://files.catbox.moe/z552sb.mp3' }, iqamah: { uri: 'https://files.catbox.moe/odol3a.mp3' } },
  { id: '7', sheikh: 'محمد رفعت', name: 'قيثارة السماء', adhan: { uri: 'https://files.catbox.moe/tgcoqg.mp3' }, iqamah: null },
  { id: '8', sheikh: 'المنشاوي', name: 'صوت مريح', adhan: { uri: 'https://files.catbox.moe/yd9gru.mp3' }, iqamah: null },
  { id: '9', sheikh: 'سيد النقشبندي', name: 'صوت قوي', adhan: { uri: 'https://files.catbox.moe/at39o6.mp3' }, iqamah: null },
  { id: '10', sheikh: 'نصر الدين طوبار', name: 'ابتهال وأذان', adhan: { uri: 'https://files.catbox.moe/nt0si1.mp3' }, iqamah: null }
];

export default function SmartAdhanApp() {
  const [selectedSheikhId, setSelectedSheikhId] = useState<string>('1'); 
  const [prayers, setPrayers] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [locationLoading, setLocationLoading] = useState(true);
  const [cityName, setCityName] = useState('جاري تحديد موقعك...');
  const [isPlaying, setIsPlaying] = useState(false);
  const [adhanEnabled, setAdhanEnabled] = useState(true);
  const [lastAdhanPlayed, setLastAdhanPlayed] = useState<string>('');

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('تنبيه', 'يجب السماح بالوصول للموقع لحساب مواقيت الصلاة بدقة.');
        setLocationLoading(false);
        return;
      }

      try {
        // طلب صلاحيات الإشعارات
        await NotificationManager.requestPermissions();
        await NotificationManager.createNotificationChannel();

        let location = await Location.getCurrentPositionAsync({});
        const coords = new Coordinates(location.coords.latitude, location.coords.longitude);
        const params = CalculationMethod.UmmAlQura();
        const date = new Date();
        const prayerTimes = new PrayerTimes(coords, date, params);

        let duhaTime = new Date(prayerTimes.sunrise);
        duhaTime.setMinutes(duhaTime.getMinutes() + 15);

        const prayersData = {
          Fajr: prayerTimes.fajr,
          Duha: duhaTime,
          Dhuhr: prayerTimes.dhuhr,
          Asr: prayerTimes.asr,
          Maghrib: prayerTimes.maghrib,
          Isha: prayerTimes.isha,
        };

        setPrayers(prayersData);

        let reverseCoords = await Location.reverseGeocodeAsync(location.coords);
        const city = reverseCoords[0]?.city || reverseCoords[0]?.region || 'موقعك الحالي';
        setCityName(city);

        // جدولة الأذان التلقائي
        const adhanSetting = await AsyncStorage.getItem('adhan_enabled');
        if (adhanSetting !== 'false') {
          await NotificationManager.scheduleAdhanNotifications(prayersData, city);
        }
      } catch (error) {
        console.log("Location error", error);
      } finally {
        setLocationLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      if (prayers && adhanEnabled) {
        const times = [
          { name: 'الفجر', time: prayers.Fajr },
          { name: 'الظهر', time: prayers.Dhuhr },
          { name: 'العصر', time: prayers.Asr },
          { name: 'المغرب', time: prayers.Maghrib },
          { name: 'العشاء', time: prayers.Isha }
        ];

        times.forEach(p => {
          const prayerKey = `${p.name}-${p.time.toISOString()}`;
          
          if (now.getHours() === p.time.getHours() && 
              now.getMinutes() === p.time.getMinutes() && 
              now.getSeconds() === 0 &&
              lastAdhanPlayed !== prayerKey) {
            
            setLastAdhanPlayed(prayerKey);
            triggerAdhan();
            NotificationManager.showAdhanNotification(p.name, cityName);
            Alert.alert("حي على الصلاة", `حان الآن موعد أذان ${p.name}`);
          }
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [prayers, selectedSheikhId, adhanEnabled, lastAdhanPlayed, cityName]);

  useEffect(() => {
    (async () => {
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        interruptionModeIOS: InterruptionModeIOS.DuckOthers,
        interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
      });
    })();
  }, []);

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
      if (status.didJustFinish) setIsPlaying(false);
    }
  };

  const triggerAdhan = async () => {
    try {
      await AudioManager.stopAll(); 
      const sheikh = LOCAL_LIBRARY.find(s => s.id === selectedSheikhId) || LOCAL_LIBRARY[0];
      const { sound: newSound } = await Audio.Sound.createAsync(
        sheikh.adhan, 
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      AudioManager.globalSound = newSound;
    } catch (e) { console.log(e); }
  };

  const playManual = async (item: any, type: 'adhan' | 'iqamah') => {
    try {
      await AudioManager.stopAll(); 
      const file = type === 'adhan' ? item.adhan : (item.iqamah ? item.iqamah : DEFAULT_IQAMAH);
      const { sound: newSound } = await Audio.Sound.createAsync(
        file, 
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      AudioManager.globalSound = newSound;
    } catch (e) { Alert.alert('خطأ', 'تعذر تشغيل الصوت. تأكد من اتصالك بالإنترنت.'); }
  };

  const stopAudio = async () => {
    await AudioManager.stopAll();
    setIsPlaying(false);
  };

  const toggleAdhan = async () => {
    const newValue = !adhanEnabled;
    setAdhanEnabled(newValue);
    await AsyncStorage.setItem('adhan_enabled', newValue ? 'true' : 'false');
    
    if (newValue && prayers) {
      await NotificationManager.scheduleAdhanNotifications(prayers, cityName);
      Alert.alert('✅ تم التفعيل', 'سيتم تشغيل الأذان تلقائياً عند حلول كل وقت');
    } else {
      Alert.alert('⏸️ تم التعطيل', 'لن يتم تشغيل الأذان تلقائياً');
    }
  };

  const formatTime = (date: Date) => {
    if (!date) return '--:--';
    return date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient colors={['#F5F7FA', '#E2E8F0']} style={styles.full}>
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.timeCard}>
              <View style={styles.locationTag}>
                <Ionicons name="location" size={18} color="#007BFF" />
                <Text style={styles.locationText}>{cityName}</Text>
              </View>
              <Text style={styles.clock}>{formatTime(currentTime)}</Text>
              {locationLoading ? (
                <ActivityIndicator color="#007BFF" />
              ) : prayers ? (
                <View style={styles.prayersContainer}>
                  <View style={styles.prayersRow}>
                    <View style={styles.prayerItem}><Text style={styles.prayerName}>الفجر</Text><Text style={styles.prayerTime}>{formatTime(prayers.Fajr)}</Text></View>
                    <View style={styles.prayerItem}><Text style={styles.prayerName}>الضحى</Text><Text style={styles.prayerTime}>{formatTime(prayers.Duha)}</Text></View>
                    <View style={styles.prayerItem}><Text style={styles.prayerName}>الظهر</Text><Text style={styles.prayerTime}>{formatTime(prayers.Dhuhr)}</Text></View>
                  </View>
                  <View style={[styles.prayersRow, {marginTop: 15}]}>
                    <View style={styles.prayerItem}><Text style={styles.prayerName}>العصر</Text><Text style={styles.prayerTime}>{formatTime(prayers.Asr)}</Text></View>
                    <View style={styles.prayerItem}><Text style={styles.prayerName}>المغرب</Text><Text style={styles.prayerTime}>{formatTime(prayers.Maghrib)}</Text></View>
                    <View style={styles.prayerItem}><Text style={styles.prayerName}>العشاء</Text><Text style={styles.prayerTime}>{formatTime(prayers.Isha)}</Text></View>
                  </View>
                </View>
              ) : null}
            </View>

            {isPlaying && (
              <TouchableOpacity style={styles.stopBtnContainer} onPress={stopAudio}>
                <Ionicons name="stop-circle" size={24} color="#FFF" />
                <Text style={styles.stopBtnText}>إيقاف الصوت الحالي</Text>
              </TouchableOpacity>
            )}

            {/* زر تفعيل/تعطيل الأذان التلقائي */}
            <TouchableOpacity 
              style={[styles.adhanToggleBtn, adhanEnabled ? styles.adhanEnabled : styles.adhanDisabled]} 
              onPress={toggleAdhan}
            >
              <Ionicons 
                name={adhanEnabled ? "notifications" : "notifications-off"} 
                size={22} 
                color="#FFF" 
              />
              <Text style={styles.adhanToggleText}>
                {adhanEnabled ? '🔔 الأذان التلقائي مفعّل' : '🔕 الأذان التلقائي معطّل'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>مؤذن الصلاة المفضل 🎤</Text>
            {LOCAL_LIBRARY.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                style={[styles.card, selectedSheikhId === item.id ? styles.selectedCard : null]}
                onPress={() => setSelectedSheikhId(item.id)}
              >
                <View style={styles.info}>
                  <Text style={[styles.sheikhName, selectedSheikhId === item.id ? {color: '#007BFF'} : null]}>
                    {item.sheikh} {selectedSheikhId === item.id ? '✅' : ''}
                  </Text>
                  <Text style={styles.desc}>{item.name}</Text>
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.btnPlay} onPress={() => playManual(item, 'adhan')}>
                    <Ionicons name="play" size={16} color="#FFF" />
                    <Text style={styles.btnText}>أذان</Text>
                  </TouchableOpacity>
                  {item.iqamah && (
                    <TouchableOpacity style={styles.btnIqamah} onPress={() => playManual(item, 'iqamah')}>
                      <MaterialCommunityIcons name="clock-check" size={16} color="#FFF" />
                      <Text style={styles.btnText}>إقامة</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            ))}
            <View style={{height: 50}} />
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }, 
  full: { flex: 1 },
  timeCard: { backgroundColor: '#FFFFFF', margin: 20, padding: 25, borderRadius: 25, alignItems: 'center', elevation: 5 },
  locationTag: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10 },
  locationText: { color: '#007BFF', fontSize: 15, marginRight: 5, fontWeight: 'bold' },
  clock: { color: '#1A202C', fontSize: 48, fontWeight: 'bold', marginVertical: 10 },
  prayersContainer: { width: '100%', marginTop: 15 },
  prayersRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingHorizontal: 10 },
  prayerItem: { alignItems: 'center', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 15, width: '30%' },
  prayerName: { color: '#64748B', fontSize: 13, fontWeight: '600' },
  prayerTime: { color: '#1E293B', fontSize: 15, fontWeight: 'bold', marginTop: 5 },
  stopBtnContainer: { flexDirection: 'row-reverse', backgroundColor: '#EF4444', marginHorizontal: 20, marginBottom: 10, padding: 15, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  stopBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginRight: 8 },
  adhanToggleBtn: { flexDirection: 'row-reverse', marginHorizontal: 20, marginBottom: 15, padding: 15, borderRadius: 15, justifyContent: 'center', alignItems: 'center', elevation: 3 },
  adhanEnabled: { backgroundColor: '#10B981' },
  adhanDisabled: { backgroundColor: '#64748B' },
  adhanToggleText: { color: '#FFF', fontSize: 15, fontWeight: 'bold', marginRight: 8 },
  sectionTitle: { color: '#1E293B', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginVertical: 15 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginHorizontal: 20, marginBottom: 15, elevation: 2, borderWidth: 1.5, borderColor: 'transparent' },
  selectedCard: { borderColor: '#007BFF', backgroundColor: '#F0F7FF' },
  info: { alignItems: 'flex-end', marginBottom: 12 },
  sheikhName: { color: '#1E293B', fontSize: 18, fontWeight: 'bold' },
  desc: { color: '#64748B', fontSize: 13, marginTop: 4 },
  actions: { flexDirection: 'row-reverse', gap: 12 },
  btnPlay: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#007BFF', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12 },
  btnIqamah: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#10B981', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12 },
  btnText: { color: '#FFF', fontSize: 14, fontWeight: '600', marginRight: 6 }
});
