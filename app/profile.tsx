// app/profile.tsx
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { auth } from './firebaseConfig';
import { signOut } from 'firebase/auth';

const MESSAGES = [
  "لا تدري لعل الله يُحدث بعد ذلك أمراً 🤍",
  "اطمئن، فإن لك رباً يدبر الأمر أفضل مما ترجوه 🌸",
  "سيستجيب، لأنه وعدك (ادعوني أستجب لكم) ✨",
  "ما أغلق الله باباً إلا وفتح لك أبواباً من رحمته 🌿"
];

export default function ProfileScreen() {
  const [randomMessage, setRandomMessage] = useState('');
  const user = auth.currentUser;

  useEffect(() => {
    // اختيار رسالة ربانية عشوائية عند فتح البروفايل
    const msg = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
    setRandomMessage(msg);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace('/auth');
  };

  if (!user) {
    return (
      <View style={[styles.container, {justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a'}]}>
        <Text style={{color: '#FFF', fontSize: 18, marginBottom: 20}}>يجب تسجيل الدخول أولاً</Text>
        <TouchableOpacity style={styles.loginBtn} onPress={() => router.replace('/auth')}>
          <Text style={styles.loginBtnText}>الذهاب لتسجيل الدخول</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0f172a', '#312e81']} style={styles.full}>
        <SafeAreaView style={styles.safe}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-forward" size={28} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={24} color="#ef4444" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollArea}>
            
            {/* بيانات المستخدم */}
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.email?.charAt(0).toUpperCase()}</Text>
              </View>
              <Text style={styles.userEmail}>{user.email}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>مُسلم مثابر 🌟</Text>
              </View>
            </View>

            {/* رسالة ربانية */}
            <View style={styles.messageCard}>
              <FontAwesome5 name="quote-right" size={20} color="#fbbf24" style={styles.quoteIcon} />
              <Text style={styles.messageTitle}>رسالة ربانية لك اليوم</Text>
              <Text style={styles.messageText}>{randomMessage}</Text>
            </View>

            {/* الإحصائيات والنقاط */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <FontAwesome5 name="coins" size={28} color="#fbbf24" />
                <Text style={styles.statNum}>1,450</Text>
                <Text style={styles.statLabel}>إجمالي النقاط</Text>
              </View>
              <View style={styles.statBox}>
                <MaterialCommunityIcons name="trophy-award" size={32} color="#10b981" />
                <Text style={styles.statNum}>12</Text>
                <Text style={styles.statLabel}>أوسمة الإنجاز</Text>
              </View>
            </View>

            {/* الآيات المحفوظة */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>الآيات المحفوظة 📖</Text>
              <TouchableOpacity style={styles.savedCard}>
                <View style={styles.savedIcon}><Ionicons name="bookmark" size={24} color="#4f46e5" /></View>
                <View style={{flex: 1, marginRight: 15}}>
                  <Text style={styles.savedText}>"فَإِنَّ مَعَ الْعُسْرِ يُسْرًا"</Text>
                  <Text style={styles.savedSub}>سورة الشرح - آية 5</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.savedCard}>
                <View style={styles.savedIcon}><Ionicons name="bookmark" size={24} color="#4f46e5" /></View>
                <View style={{flex: 1, marginRight: 15}}>
                  <Text style={styles.savedText}>"لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا"</Text>
                  <Text style={styles.savedSub}>سورة التوبة - آية 40</Text>
                </View>
              </TouchableOpacity>
            </View>

          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  full: { flex: 1 },
  safe: { flex: 1 },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { padding: 5 },
  logoutBtn: { backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: 10, borderRadius: 15 },
  scrollArea: { padding: 20, paddingBottom: 50 },
  
  userInfo: { alignItems: 'center', marginBottom: 30 },
  avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#4f46e5', justifyContent: 'center', alignItems: 'center', elevation: 10, borderWidth: 3, borderColor: '#a5b4fc' },
  avatarText: { fontSize: 40, color: '#FFF', fontWeight: 'bold' },
  userEmail: { fontSize: 18, color: '#FFF', marginTop: 15, fontWeight: '600' },
  badge: { backgroundColor: 'rgba(251, 191, 36, 0.2)', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 20, marginTop: 10, borderWidth: 1, borderColor: '#fbbf24' },
  badgeText: { color: '#fbbf24', fontWeight: 'bold' },

  messageCard: { backgroundColor: 'rgba(255,255,255,0.95)', padding: 25, borderRadius: 25, alignItems: 'center', marginBottom: 25, elevation: 5 },
  quoteIcon: { marginBottom: 10 },
  messageTitle: { fontSize: 14, color: '#64748b', marginBottom: 10, fontWeight: 'bold' },
  messageText: { fontSize: 20, color: '#1e293b', textAlign: 'center', lineHeight: 32, fontWeight: 'bold' },

  statsRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 30 },
  statBox: { width: '48%', backgroundColor: 'rgba(255,255,255,0.08)', padding: 20, borderRadius: 25, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statNum: { fontSize: 26, color: '#FFF', fontWeight: 'bold', marginTop: 10 },
  statLabel: { fontSize: 14, color: '#94a3b8', marginTop: 5 },

  section: { marginTop: 10 },
  sectionTitle: { fontSize: 22, color: '#FFF', fontWeight: 'bold', marginBottom: 15, textAlign: 'right' },
  savedCard: { flexDirection: 'row-reverse', backgroundColor: 'rgba(255,255,255,0.95)', padding: 18, borderRadius: 20, marginBottom: 15, alignItems: 'center' },
  savedIcon: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#e0e7ff', justifyContent: 'center', alignItems: 'center' },
  savedText: { fontSize: 16, color: '#1e293b', fontWeight: 'bold', textAlign: 'right' },
  savedSub: { fontSize: 13, color: '#64748b', textAlign: 'right', marginTop: 5 },

  loginBtn: { backgroundColor: '#4f46e5', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 20 },
  loginBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});