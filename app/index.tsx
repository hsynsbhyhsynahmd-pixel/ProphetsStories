import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { useRouter } from 'expo-router';
import { getApp, getApps, initializeApp } from "firebase/app";
import { addDoc, collection, getFirestore, serverTimestamp } from "firebase/firestore";
import { useEffect, useRef, useState } from 'react';
import { Alert, I18nManager, Image, ImageBackground, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CopilotProvider, CopilotStep, useCopilot, walkthroughable } from 'react-native-copilot';
import { NotificationManager } from './notificationManager';

const WalkthroughableTouchableOpacity = walkthroughable(TouchableOpacity);
const WalkthroughableView = walkthroughable(View);

if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

const firebaseConfig = {
  apiKey: "AIzaSyCKO4ylij4Gy-ax87-RTIMGyEzDwCms2MM",
  authDomain: "hussein-academy.firebaseapp.com",
  projectId: "hussein-academy",
  appId: "1:267298430114:web:193305dc8e67258d70cbfb"
};

let app;
if (getApps().length === 0) { app = initializeApp(firebaseConfig); } 
else { app = getApp(); }
const db = getFirestore(app);

const QURAN_MESSAGES = [
  "﴿ وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ﴾",
  "﴿ لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا ﴾",
  "﴿ فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ﴾",
  "﴿ وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ ﴾",
  "﴿ فَاذْكُرُونِي أَذْكُرْكُمْ ﴾"
];

const APP_SECTIONS = [
  { id: 'quran', icon: '📖', title: 'القرآن الكريم', desc: 'ابدأ رحلتك الإيمانية بقراءة وتلاوة القرآن الكريم.' },
  { id: 'azkarScreen', icon: '🤲', title: 'الأذكار اليومية', desc: 'حصن نفسك بأذكار الصباح والمساء.' },
  { id: 'hadith', icon: '📚', title: 'الأحاديث النبوية', desc: 'تعلم من هدي النبي وسنته الشريفة.' },
  { id: 'prayer', icon: '🕌', title: 'مواقيت الصلاة', desc: 'تابع مواقيت الصلاة بدقة في مدينتك.' },
  { id: 'qibla', icon: '🧭', title: 'اتجاه القبلة', desc: 'حدد اتجاه القبلة للصلاة أينما كنت.' },
  { id: 'tasbeeh', icon: '📿', title: 'السبحة الذكية', desc: 'سبح واذكر الله وتابع عدد تسبيحاتك.' },
  { id: 'stories', icon: '📜', title: 'قصص الأنبياء', desc: 'خذ العبرة والموعظة من قصص المرسلين.' },
  { id: 'khutbah', icon: '🎙️', title: 'الخطب والدروس', desc: 'استمع لأفضل المواعظ لتجديد إيمانك.' },
  { id: 'ruqyah', icon: '🛡️', title: 'الرقية الشرعية', desc: 'احمِ نفسك وأهلك بالرقية الشرعية.' },
  { id: 'quiz', icon: '🎯', title: 'أسئلة وألعاب', desc: 'اختبر معلوماتك الإسلامية بطريقة ممتعة.' },
  { id: 'recovery', icon: '🌱', title: 'طريق التعافي', desc: 'خطوات إيمانية للتخلص من العادات السيئة.' },
  { id: 'advice', icon: '💡', title: 'كنز النصائح', desc: 'نصائح غالية تفيدك في حياتك ودينك.' },
  { id: 'tribute', icon: '🕊️', title: 'صدقة جارية', desc: 'هذا التطبيق صدقة جارية عن المرحوم أحمد صبحي حسين رحمه الله.' },
];

function HomeContent() {
  const router = useRouter();
  
  // 🔥 جبنا الـ copilotEvents من هنا (ده اللي هيحل الإيرور)
  const { start, copilotEvents } = useCopilot();
  
  const scrollRef = useRef<ScrollView>(null);
  
  const [name, setName] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [quranMessage, setQuranMessage] = useState('');

  // 🔥 حساس التحريك الذكي للشاشة
  useEffect(() => {
    const handleStepChange = (step: any) => {
      if (step && step.order) {
        if (step.order <= 2) {
          scrollRef.current?.scrollTo({ y: 0, animated: true });
        } else {
          const rowIndex = Math.floor((step.order - 3) / 2);
          const scrollAmount = 250 + (rowIndex * 135);
          scrollRef.current?.scrollTo({ y: scrollAmount, animated: true });
        }
      }
    };

    if (copilotEvents) {
      copilotEvents.on('stepChange', handleStepChange);
      return () => {
        copilotEvents.off('stepChange', handleStepChange);
      };
    }
  }, [copilotEvents]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const savedName = await AsyncStorage.getItem('userName');
        const savedTheme = await AsyncStorage.getItem('appTheme');
        if (savedName) {
          setName(savedName);
          setIsRegistered(true);
        }
        if (savedTheme !== null) { setIsDarkMode(savedTheme === 'dark'); }
      } catch (error) { console.log("Error loading data", error); }
      setLoading(false);
    };

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    setQuranMessage(QURAN_MESSAGES[Math.floor(Math.random() * QURAN_MESSAGES.length)]);
    loadInitialData();

    const enableBackgroundAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          staysActiveInBackground: true,
          interruptionModeIOS: InterruptionModeIOS.DuckOthers,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
          playThroughEarpieceAndroid: false
        });
      } catch (error) { console.log(error); }
    };
    enableBackgroundAudio();
    
    // طلب صلاحيات الإشعارات
    NotificationManager.requestPermissions();
    
    return () => clearInterval(timer);
  }, []);

  const saveName = async () => {
    if (name.trim().length < 2) return Alert.alert('تنبيه', 'يرجى كتابة اسمك');
    
    // 🔥 التعديل هنا: يرفع البيانات الأول
    try {
      await addDoc(collection(db, "users"), {
        userName: name,
        deviceType: Platform.OS === 'android' ? 'أندرويد 🤖' : 'آيفون 🍎',
        registrationTime: serverTimestamp(),
        appVersion: '11.11'
      });
    } catch (error) {
      console.log("Error saving to Firebase: ", error);
    }

    // وبعدين يكمل شغله العادي كأن شيئاً لم يكن
    await AsyncStorage.setItem('userName', name);
    setIsRegistered(true);
    setShowMap(true);
  };

  const closeMapAndStartTour = () => {
    setShowMap(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setTimeout(() => { start(); }, 800);
  };

  const toggleTheme = async () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    await AsyncStorage.setItem('appTheme', newTheme ? 'dark' : 'light');
  };

  if (loading) return null;

  const theme = {
    glassOverlay: isDarkMode ? 'rgba(2, 6, 23, 0.8)' : 'rgba(255, 255, 255, 0.6)',
    text: isDarkMode ? '#FFFFFF' : '#020617',
    cardBg: isDarkMode ? 'rgba(30, 41, 59, 0.6)' : 'rgba(255, 255, 255, 0.7)',
    cardBorder: isDarkMode ? 'rgba(255, 215, 0, 0.3)' : 'rgba(20, 184, 166, 0.3)',
    accent: '#FFD700',
  };

  if (!isRegistered) {
    return (
      <ImageBackground source={require('../assets/splash.png')} style={styles.bgImage} resizeMode="cover">
        <View style={[styles.overlayFull, { backgroundColor: theme.glassOverlay }]}>
          <View style={[styles.authCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Image source={require('../assets/icon.png')} style={styles.authLogo} />
            <Text style={[styles.authTitle, {color: theme.accent}]}>يقين الإيمان</Text>
            <TextInput 
              style={[styles.input, { color: theme.text, borderColor: theme.cardBorder }]}
              placeholder="اكتب اسمك هنا..."
              placeholderTextColor="#94a3b8"
              value={name}
              onChangeText={setName}
              textAlign="right"
            />
            <TouchableOpacity style={[styles.loginBtn, {backgroundColor: theme.accent}]} onPress={saveName}>
              <Text style={styles.loginBtnText}>دخول</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    );
  }

  if (showMap) {
    return (
      <ImageBackground source={require('../assets/splash.png')} style={styles.bgImage}>
        <View style={[styles.overlayFull, { backgroundColor: theme.glassOverlay, justifyContent: 'center', padding: 20 }]}>
          <ScrollView contentContainerStyle={{alignItems: 'center', paddingTop: 40}}>
            <Text style={[styles.mapTitle, {color: theme.accent}]}>🗺️ خريطة يقين الإيمان</Text>
            
            <View style={styles.mapItem}><Text style={styles.mapIcon}>📖</Text><Text style={[styles.mapText, {color: theme.text}]}>القرآن والأذكار: رفيقك اليومي للعبادة.</Text></View>
            <View style={styles.mapItem}><Text style={styles.mapIcon}>⚙️</Text><Text style={[styles.mapText, {color: theme.text}]}>الإعدادات: لتخصيص مظهر التطبيق والبروفايل.</Text></View>
            <View style={styles.mapItem}><Text style={styles.mapIcon}>🎧</Text><Text style={[styles.mapText, {color: theme.text}]}>الصوت: يعمل في الخلفية حتى مع قفل الشاشة.</Text></View>
            <View style={styles.mapItem}><Text style={styles.mapIcon}>💡</Text><Text style={[styles.mapText, {color: theme.text}]}>نصيحة اليوم: جرعة إيمانية متجددة عند كل دخول.</Text></View>

            <TouchableOpacity style={[styles.startBtn, {backgroundColor: theme.accent}]} onPress={closeMapAndStartTour}>
              <Text style={styles.startBtnText}>ابدأ الرحلة الآن ✨</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground source={require('../assets/splash.png')} style={styles.bgImage} resizeMode="cover">
      <View style={[styles.overlayFull, { backgroundColor: theme.glassOverlay }]}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          
          <View style={styles.topBar}>
            <CopilotStep text="تغيير المظهر بين الليلي والنهاري 🌙" order={1} name="theme">
              <WalkthroughableTouchableOpacity style={[styles.iconBtn, {borderColor: theme.cardBorder}]} onPress={toggleTheme}>
                <Text style={{ fontSize: 22 }}>{isDarkMode ? '☀️' : '🌙'}</Text>
              </WalkthroughableTouchableOpacity>
            </CopilotStep>

            <TouchableOpacity onPress={() => start()} style={styles.manualBtn}>
              <Text style={styles.manualBtnText}>💡 دليل الأزرار</Text>
            </TouchableOpacity>
            
            <CopilotStep text="ملفك الشخصي، الأرشيف، ورقم الواتساب ⚙️" order={2} name="profile">
              <WalkthroughableTouchableOpacity style={[styles.iconBtn, {borderColor: theme.cardBorder}]} onPress={() => router.push('/profile')}>
                <Text style={{ fontSize: 22 }}>⚙️</Text>
              </WalkthroughableTouchableOpacity>
            </CopilotStep>
          </View>

          <View style={[styles.heroCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Image source={require('../assets/icon.png')} style={styles.heroLogoBig} />
            <Text style={[styles.heroTitleBig, {color: theme.accent}]}>يقين الإيمان</Text>
            <Text style={[styles.welcomeText, { color: theme.text }]}>السلام عليكم يا {name} 🌸</Text>
          </View>

          <View style={[styles.quranCard, { backgroundColor: 'rgba(20, 184, 166, 0.15)', borderColor: '#14b8a6' }]}>
            <Text style={styles.quranHeader}>✨ رسالة قرآنية لك</Text>
            <Text style={[styles.quranText, { color: theme.text }]}>{quranMessage}</Text>
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>أقسام التطبيق</Text>

          <View style={styles.grid}>
            {APP_SECTIONS.map((item, index) => (
              <CopilotStep key={item.id} text={item.desc} order={index + 3} name={item.id}>
                <WalkthroughableTouchableOpacity 
                  style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]} 
                  onPress={() => router.push(`/${item.id}`)}
                >
                  <View style={styles.cardIconContainer}><Text style={styles.cardIcon}>{item.icon}</Text></View>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
                </WalkthroughableTouchableOpacity>
              </CopilotStep>
            ))}
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgImage: { flex: 1, width: '100%', height: '100%' },
  overlayFull: { flex: 1 },
  scrollContainer: { padding: 15, paddingTop: Platform.OS === 'ios' ? 70 : 60, paddingBottom: 60 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, paddingHorizontal: 5 },
  iconBtn: { backgroundColor: 'rgba(255, 255, 255, 0.1)', width: 50, height: 50, borderRadius: 25, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  manualBtn: { backgroundColor: 'rgba(255, 215, 0, 0.2)', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 15, borderWidth: 1, borderColor: '#FFD700' },
  manualBtnText: { color: '#FFD700', fontSize: 13, fontWeight: 'bold' },
  heroCard: { alignItems: 'center', padding: 20, borderRadius: 30, borderWidth: 1, marginBottom: 20 },
  heroLogoBig: { width: 90, height: 90, borderRadius: 20, borderWidth: 2, borderColor: '#FFD700', marginBottom: 10 },
  heroTitleBig: { fontSize: 26, fontWeight: 'bold', marginBottom: 5 },
  welcomeText: { fontSize: 16 },
  quranCard: { padding: 18, borderRadius: 20, borderWidth: 1.5, borderStyle: 'dashed', marginBottom: 25, alignItems: 'center' },
  quranHeader: { fontSize: 14, fontWeight: 'bold', color: '#14b8a6', marginBottom: 8 },
  quranText: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', lineHeight: 28 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', padding: 15, borderRadius: 20, alignItems: 'center', marginBottom: 15, borderWidth: 1 },
  cardIconContainer: { padding: 10, marginBottom: 5, backgroundColor: 'rgba(255, 215, 0, 0.1)', borderRadius: 50 },
  cardIcon: { fontSize: 30 },
  cardTitle: { fontSize: 13, fontWeight: 'bold', textAlign: 'center' },
  authCard: { padding: 25, borderRadius: 30, borderWidth: 1, alignItems: 'center', marginTop: 100 },
  authLogo: { width: 100, height: 100, borderRadius: 25, borderWidth: 2, borderColor: '#FFD700', marginBottom: 15 },
  authTitle: { fontSize: 30, fontWeight: 'bold', marginBottom: 20 },
  input: { width: '100%', borderRadius: 10, padding: 15, borderWidth: 1, marginBottom: 15 },
  loginBtn: { width: '100%', padding: 15, borderRadius: 10, alignItems: 'center' },
  loginBtnText: { fontWeight: 'bold', color: '#000' },
  mapTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 30 },
  mapItem: { flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: 20, padding: 15, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  mapIcon: { fontSize: 35, marginLeft: 15 },
  mapText: { fontSize: 14, flex: 1, textAlign: 'right', lineHeight: 22 },
  startBtn: { width: '100%', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 20 },
  startBtnText: { color: '#000', fontSize: 18, fontWeight: 'bold' }
});

export default function HomeScreenWrapper() {
  return (
    <CopilotProvider 
      labels={{ previous: "السابق", next: "التالي", skip: "إغلاق", finish: "إغلاق" }} 
      backdropColor="rgba(0,0,0,0.85)"
      animated={true}
    >
      <HomeContent />
    </CopilotProvider>
  );
}