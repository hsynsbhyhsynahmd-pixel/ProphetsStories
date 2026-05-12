import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar, ScrollView, Dimensions, Image, ImageBackground } from 'react-native';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// استيراد مدير الأذان 🕌
import { requestNotificationPermissions, scheduleAdhan, clearAllAdhans } from './AdhanManager';

const { width } = Dimensions.get('window');
const cardWidth = (width - 45) / 2;

export default function HomeScreen() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const initApp = async () => {
      // 1. التحقق من المستخدم
      try {
        const savedName = await AsyncStorage.getItem('userName');
        if (!savedName) {
          router.replace('/auth'); 
        } else {
          setUserName(savedName);
        }
      } catch (error) {}

      // 2. تفعيل الإشعارات وجدولة الأذان التجريبي
      const hasPermission = await requestNotificationPermissions();
      if (hasPermission) {
        await clearAllAdhans(); // مسح القديم
        // هنا يمكنك ربط الـ API الخاص بمواقيت الصلاة، هذا مجرد مثال:
        // await scheduleAdhan('الفجر', '04:30');
        // await scheduleAdhan('الظهر', '12:00');
        // await scheduleAdhan('العصر', '15:30');
      }
    };
    
    initApp();
  }, []);

  const theme = {
    bgGradient: isDarkMode ? ['rgba(2, 6, 23, 0.85)', 'rgba(15, 23, 42, 0.95)'] : ['rgba(248, 250, 252, 0.9)', 'rgba(241, 245, 249, 0.98)'],
    card: isDarkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.6)',
    text: isDarkMode ? '#f8fafc' : '#0f172a',
    border: isDarkMode ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.05)',
  };

  const FeatureCard = (title: string, icon: string, color: string, route: string, type: string) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]} 
      onPress={() => router.push(route as any)}
      activeOpacity={0.7}
    >
      <View style={styles.iconBox}>
        {type === 'FA' ? <FontAwesome5 name={icon} size={35} color={color} /> :
         type === 'MCI' ? <MaterialCommunityIcons name={icon} size={40} color={color} /> :
         <Ionicons name={icon as any} size={40} color={color} />}
      </View>
      <Text style={[styles.cardTitle, { color: theme.text }]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      <ImageBackground source={require('../assets/background.jpg')} style={styles.backgroundImage} resizeMode="cover">
        <LinearGradient colors={theme.bgGradient} style={styles.full}>
          <SafeAreaView style={styles.safe}>
            
            <LinearGradient colors={['#6366f1', '#4338ca']} start={{x: 0, y: 0}} end={{x: 1, y: 0}} style={styles.glassHeader}>
              <View style={styles.headerTopRow}>
                <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/auth')}>
                  <View style={styles.avatarBox}>
                    <Text style={styles.avatarTxt}>{userName ? userName.charAt(0).toUpperCase() : '؟'}</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsDarkMode(!isDarkMode)} style={styles.themeToggle}>
                  <Ionicons name={isDarkMode ? "sunny" : "moon"} size={28} color="#fbbf24" />
                </TouchableOpacity>
              </View>

              <View style={styles.brandContainer}>
                <View style={styles.logoBadge}>
                  <Image source={require('../assets/app-logo.png')} style={styles.mainLogo} resizeMode="cover" />
                </View>
                <Text style={styles.brandTitle}>يقين الإيمان</Text>
              </View>
            </LinearGradient>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
              
              <View style={[styles.welcomeBanner, { backgroundColor: theme.card, borderColor: theme.border }]}>
                 <Text style={[styles.welcomeTitle, { color: theme.text }]}>طابت أوقاتك يا {userName} 🌿</Text>
                 <Text style={styles.welcomeSub}>"فَاذْكُرُونِي أَذْكُرْكُمْ"</Text>
              </View>

              <View style={styles.grid}>
                {FeatureCard("القرآن الكريم", "quran", "#10b981", "/surah", "FA")}
                {FeatureCard("الأذكار", "pray", "#f59e0b", "/azkarScreen", "FA")}
                
                {/* 🌟 تم حل مشكلة أيقونة الأحاديث هنا 🌟 */}
                {FeatureCard("الأحاديث", "book-outline", "#8b5cf6", "/hadith", "Ion")}
                
                {FeatureCard("المواقيت", "mosque", "#14b8a6", "/prayer", "FA")}
                {FeatureCard("الخطب والدروس", "podcast", "#4f46e5", "/khutbahs", "MCI")}
                {FeatureCard("قصص الأنبياء", "videocam", "#0284c7", "/audioStories", "Ion")}
                {FeatureCard("اتجاه القبلة", "kaaba", "#f97316", "/qibla", "FA")}
                {FeatureCard("السبحة الذكية", "timer-sand", "#db2777", "/tasbeeh", "MCI")}
                {FeatureCard("أسئلة وألعاب", "gamepad-variant", "#e11d48", "/quiz", "MCI")}
                {FeatureCard("الرقية الشرعية", "shield-check", "#059669", "/ruqyah", "MCI")}
                {FeatureCard("طريق التعافي", "smoking-off", "#ef4444", "/recovery", "MCI")}
                {FeatureCard("كنز النصائح", "treasure-chest", "#fbbf24", "/advice", "MCI")}
              </View>

            </ScrollView>
          </SafeAreaView>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }, backgroundImage: { width: '100%', height: '100%', flex: 1 }, full: { flex: 1 }, safe: { flex: 1 },
  glassHeader: { width: width, paddingTop: 10, paddingBottom: 25, borderBottomLeftRadius: 35, borderBottomRightRadius: 35, elevation: 15, shadowColor: '#4338ca', shadowOpacity: 0.5, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }, marginBottom: 20, overflow: 'hidden' },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, marginBottom: 10 },
  brandContainer: { alignItems: 'center', justifyContent: 'center', marginTop: -10 },
  brandTitle: { fontSize: 26, fontWeight: 'bold', color: '#FFF', marginTop: 10, textShadowColor: 'rgba(0, 0, 0, 0.3)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 4 },
  logoBadge: { width: 80, height: 80, borderRadius: 25, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', elevation: 8, overflow: 'hidden', borderWidth: 3, borderColor: 'rgba(255,255,255,0.8)' },
  mainLogo: { width: 80, height: 80 }, profileBtn: { padding: 5 },
  avatarBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', elevation: 5 },
  avatarTxt: { color: '#FFF', fontWeight: 'bold', fontSize: 20 }, themeToggle: { padding: 5 },
  scroll: { paddingHorizontal: 15, paddingBottom: 40 },
  welcomeBanner: { padding: 22, borderRadius: 25, marginBottom: 25, alignItems: 'center', borderWidth: 1.5, elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  welcomeTitle: { fontSize: 19, fontWeight: 'bold', textAlign: 'center' }, welcomeSub: { color: '#6366f1', fontSize: 14, marginTop: 4, fontWeight: '700' },
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: cardWidth, paddingVertical: 28, borderRadius: 28, alignItems: 'center', marginBottom: 15, borderWidth: 1.5, elevation: 6, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8 },
  iconBox: { marginBottom: 12 }, cardTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
});