import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalculationMethod, Coordinates, PrayerTimes } from 'adhan';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AdhanConfig, AdhanManager } from '../utils/AdhanManager';
import { AudioManager } from './audioManager';
import { AudioNotificationManager } from './audioNotificationManager';
import { audioProtectionManager } from './audioProtection';
import { NotificationManager } from './notificationManager';

const { width } = Dimensions.get('window');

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
  const router = useRouter();
  const [selectedSheikhId, setSelectedSheikhId] = useState<string>('1'); 
  const [prayers, setPrayers] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [locationLoading, setLocationLoading] = useState(true);
  const [cityName, setCityName] = useState('جاري تحديد موقعك...');
  const [isPlaying, setIsPlaying] = useState(false);
  const [adhanEnabled, setAdhanEnabled] = useState(true);
  const [lastAdhanPlayed, setLastAdhanPlayed] = useState<string>('');
  
  // 🔊 التحكم في الصوت
  const [volume, setVolume] = useState(1.0);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  
  // ⏰ التذكير بالصلاة على فترات
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(30); // بالدقائق
  const reminderTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 📊 شريط الإشعارات
  const [notificationBanner, setNotificationBanner] = useState<{type: string, message: string} | null>(null);
  
  // 🔔 مرجع لإلغاء مستمعي الإشعارات
  const notificationListenerRef = useRef<any>(null);
  const adhanNotificationListenerRef = useRef<any>(null);

  useEffect(() => {
    (async () => {
      // 🔧 إعداد نمط الصوت
      await AdhanManager.setupAudioMode();
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('تنبيه', 'يجب السماح بالوصول للموقع لحساب مواقيت الصلاة بدقة.');
        setLocationLoading(false);
        return;
      }

      try {
        // 🔔 طلب صلاحيات الإشعارات
        await AdhanManager.requestNotificationPermissions();
        await NotificationManager.requestPermissions();
        await NotificationManager.createNotificationChannels();

        // ✅ إضافة Listener للإشعارات - تشغيل الأذان عند ظهور الإشعار
        notificationListenerRef.current = Notifications.addNotificationReceivedListener(async (notification) => {
          const data = notification.request.content.data;
          
          if (data?.type === 'adhan') {
            // جلب الشيخ المحفوظ من AsyncStorage
            const savedSheikhId = await AsyncStorage.getItem('selected_sheikh_id') || '1';
            const sheikh = LOCAL_LIBRARY.find(s => s.id === savedSheikhId) || LOCAL_LIBRARY[0];
            
            try {
              // إيقاف أي صوت سابق
              await AdhanManager.stopAdhan();
              audioProtectionManager.stopAllAudio();
              
              // تشغيل الأذان
              await AdhanManager.playAdhan(data.prayerName || 'الصلاة', savedSheikhId);
              
              // تحديث حالة التشغيل
              setIsPlaying(true);
              
              // عرض إشعار التشغيل
              await AudioNotificationManager.showAudioNotification({
                audioType: 'audio',
                title: `أذان ${data.prayerName}`,
                sheikh: sheikh.sheikh,
                isPlaying: true,
                currentIndex: 0,
                totalItems: 1,
              });
              
              // تشغيل الإقامة بعد 15 دقيقة
              setTimeout(async () => {
                try {
                  await AdhanManager.playIqamah(data.prayerName || 'الصلاة', savedSheikhId);
                  setIsPlaying(false);
                } catch (e) {
                  console.log('خطأ في تشغيل الإقامة:', e);
                }
              }, 15 * 60 * 1000);
            } catch (e) {
              console.log('خطأ في تشغيل الأذان من الإشعار:', e);
            }
          }
        });

        // تحميل الإعدادات المحفوظة
        const savedVolume = await AsyncStorage.getItem('adhan_volume');
        if (savedVolume) setVolume(parseFloat(savedVolume));

        const savedSheikhId = await AsyncStorage.getItem('selected_sheikh_id');
        if (savedSheikhId) setSelectedSheikhId(savedSheikhId);
        
        const savedReminder = await AsyncStorage.getItem('prayer_reminder_enabled');
        if (savedReminder === 'true') {
          setReminderEnabled(true);
          const interval = await AsyncStorage.getItem('prayer_reminder_interval');
          if (interval) setReminderInterval(parseInt(interval));
        }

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

        // 📅 جدولة الأذان التلقائي باستخدام AdhanManager
        const adhanSetting = await AsyncStorage.getItem('adhan_enabled');
        if (adhanSetting !== 'false') {
          // جدولة الأذان التلقائي مع AdhanManager
          const adhanConfig: AdhanConfig = {
            sheikhId: savedSheikhId || '1',
            adhanTimes: {
              Fajr: prayersData.Fajr,
              Dhuhr: prayersData.Dhuhr,
              Asr: prayersData.Asr,
              Maghrib: prayersData.Maghrib,
              Isha: prayersData.Isha,
            },
            iqamahDelayMinutes: 15,
            isEnabled: true,
            cityName: city,
          };
          
          await AdhanManager.scheduleAdhan(adhanConfig);
          
          // إعداد مستمعي الإشعارات
          adhanNotificationListenerRef.current = AudioNotificationManager.setupAudioNotificationListeners({
            onNext: () => { console.log('زر التالي في الإشعار'); },
            onPrevious: () => { console.log('زر السابق في الإشعار'); },
            onTogglePlayPause: async () => {
              if (isPlaying) {
                await AdhanManager.stopAll();
                setIsPlaying(false);
              }
            },
            onDismiss: async () => {
              await AudioNotificationManager.dismissAudioNotification();
            },
          });
        }

        // تفعيل تذكيرات الأذكار
        if (reminderEnabled) {
          NotificationManager.startPrayerReminders(reminderInterval);
        }

        return () => {
          if (notificationListenerRef.current) {
            notificationListenerRef.current.remove();
          }
          if (adhanNotificationListenerRef.current) {
            adhanNotificationListenerRef.current();
          }
        };
      } catch (error) {
        console.log("Location error", error);
      } finally {
        setLocationLoading(false);
      }
    })();
  }, []);

  // ⏰ مؤقت التذكير بالصلاة على فترات
  useEffect(() => {
    if (reminderEnabled && prayers) {
      startReminderTimer();
    } else {
      stopReminderTimer();
    }
    
    return () => stopReminderTimer();
  }, [reminderEnabled, reminderInterval, prayers]);

  const startReminderTimer = () => {
    stopReminderTimer();
    reminderTimerRef.current = setInterval(() => {
      showPrayerReminder();
    }, reminderInterval * 60 * 1000);
  };

  const stopReminderTimer = () => {
    if (reminderTimerRef.current) {
      clearInterval(reminderTimerRef.current);
      reminderTimerRef.current = null;
    }
  };

  const showPrayerReminder = () => {
    const now = new Date();
    const prayersArray = [
      { name: 'الفجر', time: prayers.Fajr },
      { name: 'الظهر', time: prayers.Dhuhr },
      { name: 'العصر', time: prayers.Asr },
      { name: 'المغرب', time: prayers.Maghrib },
      { name: 'العشاء', time: prayers.Isha }
    ];
    
    // إيجاد أقرب صلاة لم تأتِ بعد
    const nextPrayer = prayersArray.find(p => p.time > now);
    const prevPrayer = [...prayersArray].reverse().find(p => p.time <= now);
    
    let message = '';
    if (nextPrayer) {
      const minsUntil = Math.round((nextPrayer.time.getTime() - now.getTime()) / 60000);
      message = `تذكير: باقي ${minsUntil} دقائق على أذان ${nextPrayer.name}`;
    } else {
      message = 'غداً بإذن الله، لا تنس أذان الفجر 🌙';
    }
    
    // إظهار شريط الإشعار
    setNotificationBanner({ type: 'reminder', message });
    
    // إشعار نظامي
    NotificationManager.showAdhanNotification('تذكير', cityName);
  };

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
            triggerAdhan(p.name);
            NotificationManager.showAdhanNotification(p.name, cityName);
            
            // إشعار في الشريط
            setNotificationBanner({ type: 'adhan', message: `حان الآن موعد أذان ${p.name}` });
            
            setTimeout(() => setNotificationBanner(null), 5000);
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

  // 🛑 تنظيف عند الخروج من الصفحة
  useEffect(() => {
    return () => {
      audioProtectionManager.stopAllAudio();
      AudioNotificationManager.dismissAudioNotification();
      AdhanManager.stopAll();
    };
  }, []);

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
      if (status.didJustFinish) setIsPlaying(false);
    }
  };

  const triggerAdhan = async (prayerName: string = '') => {
    try {
      // استخدام audioProtectionManager لمنع التضارب
      if (!audioProtectionManager.canPlayAudio('prayer')) {
        console.log('⚠️ لا يمكن تشغيل الصوت الآن');
        return;
      }

      audioProtectionManager.startPlaying('prayer');
      await AudioManager.stopAll(); 
      const sheikh = LOCAL_LIBRARY.find(s => s.id === selectedSheikhId) || LOCAL_LIBRARY[0];
      const { sound: newSound } = await Audio.Sound.createAsync(
        sheikh.adhan, 
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      // 🔊 ضبط الصوت
      await newSound.setVolumeAsync(volume);
      AudioManager.globalSound = newSound;
    } catch (e) { 
      console.log('خطأ في تشغيل الأذان:', e);
      audioProtectionManager.stopAllAudio();
    }
  };

  // 🎤 تشغيل الأذان يدويّاً
  const playAdhanManually = async (item: any) => {
    try {
      if (!audioProtectionManager.canPlayAudio('prayer')) {
        Alert.alert('تنبيه', 'يوجد صوت قيد التشغيل حالياً. يرجى إيقافه أولاً.');
        return;
      }

      audioProtectionManager.startPlaying('prayer');
      await AudioManager.stopAll();
      const { sound: newSound } = await Audio.Sound.createAsync(
        item.adhan, 
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      await newSound.setVolumeAsync(volume);
      AudioManager.globalSound = newSound;
      
      // إشعار في الشريط
      setNotificationBanner({ type: 'audio', message: `جاري تشغيل الأذان - ${item.sheikh}` });
      setTimeout(() => setNotificationBanner(null), 4000);
    } catch (e) { 
      Alert.alert('خطأ', 'تعذر تشغيل الصوت. تأكد من اتصالك بالإنترنت.');
      audioProtectionManager.stopAllAudio();
    }
  };

  // 🚪 تشغيل الإقامة يدويّاً
  const playIqamahManually = async (item: any) => {
    try {
      if (!audioProtectionManager.canPlayAudio('prayer')) {
        Alert.alert('تنبيه', 'يوجد صوت قيد التشغيل حالياً. يرجى إيقافه أولاً.');
        return;
      }

      audioProtectionManager.startPlaying('prayer');
      await AudioManager.stopAll();
      const file = item.iqamah ? item.iqamah : DEFAULT_IQAMAH;
      const { sound: newSound } = await Audio.Sound.createAsync(
        file, 
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      await newSound.setVolumeAsync(volume);
      AudioManager.globalSound = newSound;
      
      // إشعار في الشريط
      setNotificationBanner({ type: 'audio', message: `جاري تشغيل الإقامة - ${item.sheikh}` });
      setTimeout(() => setNotificationBanner(null), 4000);
    } catch (e) { 
      Alert.alert('خطأ', 'تعذر تشغيل الصوت. تأكد من اتصالك بالإنترنت.');
      audioProtectionManager.stopAllAudio();
    }
  };

  const stopAudio = async () => {
    await AudioManager.stopAll();
    await AdhanManager.stopAll();
    await AudioNotificationManager.dismissAudioNotification();
    audioProtectionManager.stopAllAudio();
    setIsPlaying(false);
  };

  const toggleAdhan = async () => {
    const newValue = !adhanEnabled;
    setAdhanEnabled(newValue);
    await AsyncStorage.setItem('adhan_enabled', newValue ? 'true' : 'false');
    
    if (newValue && prayers) {
      // جدولة الأذان الجديد
      const savedSheikhId = await AsyncStorage.getItem('selected_sheikh_id') || '1';
      const adhanConfig: AdhanConfig = {
        sheikhId: savedSheikhId,
        adhanTimes: {
          Fajr: prayers.Fajr,
          Dhuhr: prayers.Dhuhr,
          Asr: prayers.Asr,
          Maghrib: prayers.Maghrib,
          Isha: prayers.Isha,
        },
        iqamahDelayMinutes: 15,
        isEnabled: true,
        cityName: cityName,
      };
      
      await AdhanManager.scheduleAdhan(adhanConfig);
      setNotificationBanner({ type: 'success', message: '✅ تم تفعيل الأذان التلقائي' });
    } else {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await AdhanManager.stopAll();
      setNotificationBanner({ type: 'info', message: '⏸️ تم تعطيل الأذان التلقائي' });
    }
    setTimeout(() => setNotificationBanner(null), 4000);
  };

  // 🔊 تغيير مستوى الصوت
  const changeVolume = async (delta: number) => {
    const newVolume = Math.max(0, Math.min(1, volume + delta));
    setVolume(newVolume);
    await AsyncStorage.setItem('adhan_volume', newVolume.toString());
    
    // ضبط صوت الصوت الحالي إن وجد
    if (AudioManager.globalSound) {
      await AudioManager.globalSound.setVolumeAsync(newVolume);
    }
    
    setNotificationBanner({ type: 'volume', message: `🔊 الصوت: ${Math.round(newVolume * 100)}%` });
    setTimeout(() => setNotificationBanner(null), 1500);
  };

  // ⏰ تفعيل/تعطيل التذكير
  const toggleReminder = async () => {
    const newValue = !reminderEnabled;
    setReminderEnabled(newValue);
    await AsyncStorage.setItem('prayer_reminder_enabled', newValue ? 'true' : 'false');
    
    if (newValue) {
      setNotificationBanner({ type: 'success', message: `✅ تم تفعيل التذكير كل ${reminderInterval} دقيقة` });
    } else {
      setNotificationBanner({ type: 'info', message: '⏸️ تم تعطيل التذكير' });
    }
    setTimeout(() => setNotificationBanner(null), 4000);
  };

  // ⏰ تغيير فترة التذكير
  const changeReminderInterval = async (delta: number) => {
    const newInterval = Math.max(15, Math.min(120, reminderInterval + delta));
    setReminderInterval(newInterval);
    await AsyncStorage.setItem('prayer_reminder_interval', newInterval.toString());
    
    if (reminderEnabled) {
      startReminderTimer();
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
          {/* زرار الرجوع */}
          <View style={styles.backButtonContainer}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-forward" size={26} color="#007BFF" />
              <Text style={styles.backButtonText}>رجوع</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            
            {/* 📊 شريط الإشعارات */}
            {notificationBanner && (
              <View style={styles.notificationBanner}>
                <Text style={styles.notificationText}>{notificationBanner.message}</Text>
                <TouchableOpacity onPress={() => setNotificationBanner(null)}>
                  <Ionicons name="close" size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            )}
            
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

            {/* 🔊 شريط التحكم في الصوت */}
            <View style={styles.volumeControl}>
              <TouchableOpacity onPress={() => changeVolume(-0.1)}>
                <Ionicons name="volume-low" size={24} color="#007BFF" />
              </TouchableOpacity>
              <View style={styles.volumeBarContainer}>
                <View style={[styles.volumeBar, { width: `${volume * 100}%` }]} />
              </View>
              <Text style={styles.volumeText}>{Math.round(volume * 100)}%</Text>
              <TouchableOpacity onPress={() => changeVolume(0.1)}>
                <Ionicons name="volume-high" size={24} color="#007BFF" />
              </TouchableOpacity>
            </View>

            {/* 🔔 زر تفعيل/تعطيل الأذان التلقائي */}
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

            {/* ⏰ قسم التذكير بالصلاة على فترات */}
            <View style={styles.reminderSection}>
              <TouchableOpacity 
                style={[styles.reminderToggleBtn, reminderEnabled ? styles.reminderEnabled : styles.reminderDisabled]} 
                onPress={toggleReminder}
              >
                <Ionicons 
                  name={reminderEnabled ? "alarm" : "alarm-outline"} 
                  size={22} 
                  color="#FFF" 
                />
                <Text style={styles.reminderToggleText}>
                  {reminderEnabled ? '⏰ تذكير مفعّل' : '⏰ تذكير معطّل'}
                </Text>
              </TouchableOpacity>
              
              {reminderEnabled && (
                <View style={styles.reminderIntervalControl}>
                  <TouchableOpacity onPress={() => changeReminderInterval(-15)} style={styles.intervalBtn}>
                    <Ionicons name="remove" size={24} color="#007BFF" />
                  </TouchableOpacity>
                  <Text style={styles.intervalText}>كل {reminderInterval} دقيقة</Text>
                  <TouchableOpacity onPress={() => changeReminderInterval(15)} style={styles.intervalBtn}>
                    <Ionicons name="add" size={24} color="#007BFF" />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <Text style={styles.sectionTitle}>مؤذن الصلاة المفضل 🎤</Text>
            {LOCAL_LIBRARY.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                style={[styles.card, selectedSheikhId === item.id ? styles.selectedCard : null]}
                onPress={async () => {
                  setSelectedSheikhId(item.id);
                  await AsyncStorage.setItem('selected_sheikh_id', item.id);
                }}
              >
                <View style={styles.info}>
                  <Text style={[styles.sheikhName, selectedSheikhId === item.id ? {color: '#007BFF'} : null]}>
                    {item.sheikh} {selectedSheikhId === item.id ? '✅' : ''}
                  </Text>
                  <Text style={styles.desc}>{item.name}</Text>
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.btnPlay} onPress={() => playAdhanManually(item)}>
                    <Ionicons name="play" size={16} color="#FFF" />
                    <Text style={styles.btnText}>أذان</Text>
                  </TouchableOpacity>
                  {item.iqamah && (
                    <TouchableOpacity style={styles.btnIqamah} onPress={() => playIqamahManually(item)}>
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
  
  // زرار الرجوع
  backButtonContainer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 5 },
  backButton: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#FFF', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 15, alignSelf: 'flex-start', elevation: 3 },
  backButtonText: { color: '#007BFF', fontSize: 16, fontWeight: 'bold', marginRight: 8 },
  
  // 📊 شريط الإشعارات
  notificationBanner: {
    backgroundColor: '#11998e',
    marginHorizontal: 20,
    marginTop: 10,
    padding: 15,
    borderRadius: 15,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 5,
  },
  notificationText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'right',
  },
  
  // 🔊 شريط التحكم في الصوت
  volumeControl: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
  },
  volumeBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginHorizontal: 12,
  },
  volumeBar: {
    height: 8,
    backgroundColor: '#11998e',
    borderRadius: 4,
  },
  volumeText: {
    color: '#1E293B',
    fontSize: 14,
    fontWeight: 'bold',
    width: 45,
    textAlign: 'center',
  },
  
  // ⏰ قسم التذكير
  reminderSection: {
    marginHorizontal: 20,
    marginBottom: 15,
  },
  reminderToggleBtn: {
    flexDirection: 'row-reverse',
    padding: 15,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  reminderEnabled: { backgroundColor: '#F59E0B' },
  reminderDisabled: { backgroundColor: '#94A3B8' },
  reminderToggleText: { color: '#FFF', fontSize: 15, fontWeight: 'bold', marginRight: 8 },
  
  reminderIntervalControl: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFF',
    marginTop: 10,
    padding: 12,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  intervalBtn: {
    width: 44,
    height: 44,
    backgroundColor: '#F0F7FF',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  intervalText: {
    color: '#1E293B',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 20,
  },
  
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

// إضافة استيراد Notifications إذا لم يكن موجوداً

