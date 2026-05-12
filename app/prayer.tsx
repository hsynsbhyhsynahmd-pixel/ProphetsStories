import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, StatusBar, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import { PrayerTimes, Coordinates, CalculationMethod } from 'adhan';
import * as Location from 'expo-location';

const DEFAULT_IQAMAH = require('../assets/audio/basit_iqamah.mp3');

const LOCAL_LIBRARY = [
  { id: '1', sheikh: 'عبد الباسط عبد الصمد', name: 'أذان خاشع', adhan: require('../assets/audio/basit_adhan.mp3'), iqamah: require('../assets/audio/basit_iqamah.mp3') },
  { id: '2', sheikh: 'ياسر الدوسري', name: 'أذان الحرم', adhan: require('../assets/audio/dousari_adhan.mp3'), iqamah: require('../assets/audio/dousari_iqamah.mp3') },
  { id: '3', sheikh: 'ناصر القطامي', name: 'أداء مميز', adhan: require('../assets/audio/qatami_adhan.mp3'), iqamah: require('../assets/audio/qatami_iqamah.mp3') },
  { id: '4', sheikh: 'مشاري العفاسي', name: 'أذان العصر', adhan: require('../assets/audio/afasy_adhan.mp3'), iqamah: require('../assets/audio/afasy_iqamah.mp3') },
  { id: '5', sheikh: 'علي ملا', name: 'مؤذن الحرم المكي', adhan: require('../assets/audio/mulla_adhan.mp3'), iqamah: require('../assets/audio/mulla_iqamah.mp3') },
  { id: '6', sheikh: 'محمد قصاص', name: 'المسجد النبوي', adhan: require('../assets/audio/qasas_adhan.mp3'), iqamah: require('../assets/audio/qasas_iqamah.mp3') },
  { id: '7', sheikh: 'محمد رفعت', name: 'قيثارة السماء', adhan: require('../assets/audio/rifaat_adhan.mp3'), iqamah: null },
  { id: '8', sheikh: 'المنشاوي', name: 'صوت مريح', adhan: require('../assets/audio/minshawi_adhan.mp3'), iqamah: null },
  { id: '9', sheikh: 'سيد النقشبندي', name: 'صوت قوي', adhan: require('../assets/audio/naqshbandi_adhan.mp3'), iqamah: null },
  { id: '10', sheikh: 'نصر الدين طوبار', name: 'ابتهال وأذان', adhan: require('../assets/audio/tobar_adhan.mp3'), iqamah: null }
];

export default function SmartAdhanApp() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [selectedSheikhId, setSelectedSheikhId] = useState<string>('1'); 
  const [prayers, setPrayers] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [locationLoading, setLocationLoading] = useState(true);
  const [cityName, setCityName] = useState('جاري تحديد موقعك...');

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('تنبيه', 'يجب السماح بالوصول للموقع لحساب مواقيت الصلاة بدقة.');
        setLocationLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const coords = new Coordinates(location.coords.latitude, location.coords.longitude);
      const params = CalculationMethod.UmmAlQura();
      const date = new Date();
      const prayerTimes = new PrayerTimes(coords, date, params);

      let duhaTime = new Date(prayerTimes.sunrise);
      duhaTime.setMinutes(duhaTime.getMinutes() + 15);

      setPrayers({
        Fajr: prayerTimes.fajr,
        Duha: duhaTime,
        Dhuhr: prayerTimes.dhuhr,
        Asr: prayerTimes.asr,
        Maghrib: prayerTimes.maghrib,
        Isha: prayerTimes.isha,
      });

      let reverseCoords = await Location.reverseGeocodeAsync(location.coords);
      if (reverseCoords.length > 0) {
        setCityName(reverseCoords[0].city || reverseCoords[0].region || 'موقعك الحالي');
      }
      setLocationLoading(false);
    })();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      if (prayers) {
        const times = [
          { name: 'الفجر', time: prayers.Fajr },
          { name: 'الظهر', time: prayers.Dhuhr },
          { name: 'العصر', time: prayers.Asr },
          { name: 'المغرب', time: prayers.Maghrib },
          { name: 'العشاء', time: prayers.Isha }
        ];

        times.forEach(p => {
          if (now.getHours() === p.time.getHours() && now.getMinutes() === p.time.getMinutes() && now.getSeconds() === 0) {
            triggerAdhan();
            Alert.alert("حي على الصلاة", `حان الآن موعد أذان ${p.name}`);
          }
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [prayers, selectedSheikhId]);

  useEffect(() => {
    (async () => {
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        interruptionModeAndroid: 1, 
      });
    })();
  }, []);

  const triggerAdhan = async () => {
    try {
      if (sound) await sound.unloadAsync();
      const sheikh = LOCAL_LIBRARY.find(s => s.id === selectedSheikhId) || LOCAL_LIBRARY[0];
      const { sound: newSound } = await Audio.Sound.createAsync(sheikh.adhan, { shouldPlay: true });
      setSound(newSound);
    } catch (e) { console.log(e); }
  };

  const playManual = async (item: any, type: 'adhan' | 'iqamah') => {
    try {
      if (sound) await sound.unloadAsync();
      const file = type === 'adhan' ? item.adhan : (item.iqamah ? item.iqamah : DEFAULT_IQAMAH);
      const { sound: newSound } = await Audio.Sound.createAsync(file, { shouldPlay: true });
      setSound(newSound);
    } catch (e) { Alert.alert('خطأ', 'تعذر تشغيل الصوت'); }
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

            <Text style={styles.sectionTitle}>مؤذن الصلاة المفضل 🎤</Text>

            {LOCAL_LIBRARY.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                style={[styles.card, selectedSheikhId === item.id ? styles.selectedCard : null]}
                onPress={() => setSelectedSheikhId(item.id)}
                activeOpacity={0.8}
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
                  <TouchableOpacity style={styles.btnIqamah} onPress={() => playManual(item, 'iqamah')}>
                    <MaterialCommunityIcons name="clock-check" size={16} color="#FFF" />
                    <Text style={styles.btnText}>إقامة</Text>
                  </TouchableOpacity>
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
  timeCard: { 
    backgroundColor: '#FFFFFF', 
    margin: 20, 
    padding: 25, 
    borderRadius: 25, 
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5
  },
  locationTag: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10 },
  locationText: { color: '#007BFF', fontSize: 15, marginRight: 5, fontWeight: 'bold' },
  clock: { color: '#1A202C', fontSize: 48, fontWeight: 'bold', marginVertical: 10 },
  prayersContainer: { width: '100%', marginTop: 15 },
  prayersRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingHorizontal: 10 },
  prayerItem: { alignItems: 'center', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 15, width: '30%' },
  prayerName: { color: '#64748B', fontSize: 13, fontWeight: '600' },
  prayerTime: { color: '#1E293B', fontSize: 15, fontWeight: 'bold', marginTop: 5 },
  sectionTitle: { color: '#1E293B', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginVertical: 15 },
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    padding: 18, 
    marginHorizontal: 20, 
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: 'transparent'
  },
  selectedCard: { borderColor: '#007BFF', backgroundColor: '#F0F7FF' },
  info: { alignItems: 'flex-end', marginBottom: 12 },
  sheikhName: { color: '#1E293B', fontSize: 18, fontWeight: 'bold' },
  desc: { color: '#64748B', fontSize: 13, marginTop: 4 },
  actions: { flexDirection: 'row-reverse', gap: 12 },
  btnPlay: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#007BFF', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12 },
  btnIqamah: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#10B981', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12 },
  btnText: { color: '#FFF', fontSize: 14, fontWeight: '600', marginRight: 6 }
});