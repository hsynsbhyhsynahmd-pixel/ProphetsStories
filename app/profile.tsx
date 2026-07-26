import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Alert, ScrollView, ImageBackground, Share, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

// قائمة النصائح المتغيرة
const ADVICES = [
  "المحافظة على صلاة الجماعة في المسجد تنير قلبك وتبارك في رزقك.",
  "بر الوالدين مفتاح لكل أبواب الخير المغلقة في حياتك.",
  "تبسمك في وجه أخيك صدقة.. انشر البهجة أينما كنت.",
  "إن الله يحب إذا عمل أحدكم عملاً أن يتقنه.. أخلص في عملك اليوم.",
  "لا يزال لسانك رطباً من ذكر الله.. سبح واستغفر الآن.",
  "الصدقة تطفئ غضب الرب وتدفع ميتة السوء.. تصدق ولو بالقليل.",
  "خيركم من تعلم القرآن وعلمه.. اجعل للقرآن نصيباً من يومك."
];

export default function ProfileScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [bookmarks, setBookmarks] = useState([]); // الأرشيف المدمج
  const [dailyAdvice, setDailyAdvice] = useState(''); // نصيحة اليوم

  useEffect(() => {
    loadData();
    // اختيار نصيحة عشوائية عند كل دخول للبروفايل
    const randomAdvice = ADVICES[Math.floor(Math.random() * ADVICES.length)];
    setDailyAdvice(randomAdvice);
  }, []);

  const loadData = async () => {
    try {
      const savedName = await AsyncStorage.getItem('userName');
      const savedTheme = await AsyncStorage.getItem('appTheme');
      const savedVerses = await AsyncStorage.getItem('savedVerses');
      
      if (savedName) setName(savedName);
      if (savedTheme !== null) setIsDarkMode(savedTheme === 'dark');
      if (savedVerses) setBookmarks(JSON.parse(savedVerses));
    } catch (e) {
      console.log("Error loading profile data");
    }
  };

  // حذف آية من الأرشيف المدمج
  const deleteBookmark = async (index) => {
    Alert.alert("حذف آية", "هل تريد إزالة هذه الآية من أرشيفك؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", onPress: async () => {
        const newBookmarks = [...bookmarks];
        newBookmarks.splice(index, 1);
        setBookmarks(newBookmarks);
        await AsyncStorage.setItem('savedVerses', JSON.stringify(newBookmarks));
      }, style: "destructive" }
    ]);
  };

  const onShare = async () => {
    try {
      await Share.share({
        message: `تطبيق (يقين الإيمان) - رفيقك إلى الله. صدقة جارية وبدون إعلانات! ✨`,
      });
    } catch (error) { console.log(error.message); }
  };

  const handleLogout = async () => {
    Alert.alert("تغيير الاسم", "سيتم مسح اسمك والعودة لشاشة البداية، هل أنت متأكد؟", [
      { text: "تراجع", style: "cancel" },
      { text: "تأكيد", onPress: async () => { 
          await AsyncStorage.removeItem('userName'); 
          router.replace('/'); 
        }, style: "destructive" 
      }
    ]);
  };

  const theme = {
    glass: isDarkMode ? 'rgba(30, 41, 59, 0.6)' : 'rgba(255, 255, 255, 0.7)',
    text: isDarkMode ? '#fff' : '#020617',
    border: isDarkMode ? 'rgba(255, 215, 0, 0.2)' : 'rgba(20, 184, 166, 0.2)',
  };

  return (
    <ImageBackground source={require('../assets/splash.png')} style={styles.bg}>
      <View style={[styles.overlay, { backgroundColor: isDarkMode ? 'rgba(2, 6, 23, 0.85)' : 'rgba(255, 255, 255, 0.85)' }]}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          
          {/* زرار الرجوع */}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={[styles.backText, {color: theme.text}]}>← العودة للرئيسية</Text>
          </TouchableOpacity>

          {/* هيدر البروفايل */}
          <View style={styles.headerSection}>
            <View style={styles.avatarContainer}>
              <Text style={{fontSize: 50}}>👤</Text>
            </View>
            <Text style={[styles.userName, {color: theme.text}]}>{name}</Text>
            <Text style={styles.userStatus}>زائر في رحاب الإيمان ✨</Text>
          </View>

          {/* ✨ قسم نصيحة اليوم (الميزة الجديدة) ✨ */}
          <View style={[styles.card, { backgroundColor: 'rgba(255, 215, 0, 0.1)', borderColor: '#FFD700' }]}>
            <Text style={[styles.cardTitle, {color: '#FFD700'}]}>💡 نصيحة تهمك اليوم</Text>
            <Text style={[styles.adviceText, {color: theme.text}]}>{dailyAdvice}</Text>
          </View>

          {/* --- قسم الأرشيف (الآيات المحفوظة) --- */}
          <View style={[styles.card, { backgroundColor: theme.glass, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, {color: theme.text}]}>📖 أرشيف الآيات الخاصة بك</Text>
            
            {bookmarks.length === 0 ? (
              <Text style={styles.emptyText}>لا توجد آيات محفوظة حالياً. علم على الآيات أثناء القراءة لتظهر هنا.</Text>
            ) : (
              bookmarks.map((item, index) => (
                <View key={index} style={styles.verseItem}>
                  <Text style={styles.verseText}>{item.text}</Text>
                  <View style={styles.verseFooter}>
                    <Text style={styles.verseInfo}>{item.surahName} - آية {item.verseNumber}</Text>
                    <TouchableOpacity onPress={() => deleteBookmark(index)}>
                      <Text style={styles.deleteText}>إزالة</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* --- قسم الدعم والمشاركة (مع الرقم السعودي المحدث) --- */}
          <View style={[styles.card, { backgroundColor: theme.glass, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, {color: theme.text}]}>🛠️ مركز الدعم والتقنية</Text>
            
            <TouchableOpacity style={styles.actionRow} onPress={() => Linking.openURL('whatsapp://send?phone=+966540043805&text=السلام عليكم يا مبرمج حسين')}>
              <Text style={[styles.actionLabel, {color: theme.text}]}>💬 تواصل معنا واتساب</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionRow} onPress={onShare}>
              <Text style={[styles.actionLabel, {color: theme.text}]}>📢 مشاركة التطبيق (صدقة جارية)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionRow} onPress={() => Linking.openURL('mailto:support@yaqeen.com')}>
              <Text style={[styles.actionLabel, {color: theme.text}]}>📧 مراسلة الدعم الفني</Text>
            </TouchableOpacity>
          </View>

          {/* زرار تغيير الاسم / خروج */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>🚪 تغيير اسم المستخدم</Text>
          </TouchableOpacity>

          <Text style={styles.footerBranding}>برمجة وتطوير حسين © 2026</Text>

        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { flex: 1 },
  scroll: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  backBtn: { marginBottom: 20, alignSelf: 'flex-start' },
  backText: { fontSize: 16, fontWeight: 'bold' },

  headerSection: { alignItems: 'center', marginBottom: 25 },
  avatarContainer: { width: 90, height: 90, backgroundColor: 'rgba(255,215,0,0.15)', borderRadius: 45, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#FFD700', marginBottom: 12 },
  userName: { fontSize: 26, fontWeight: 'bold' },
  userStatus: { fontSize: 14, color: '#14b8a6', marginTop: 4 },

  card: { padding: 18, borderRadius: 22, borderWidth: 1, marginBottom: 20 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 15, textAlign: 'right' },
  
  // تنسيق النصيحة
  adviceText: { fontSize: 16, textAlign: 'right', lineHeight: 24, fontWeight: '500' },

  // تنسيق الأرشيف جوه الكارت
  verseItem: { backgroundColor: 'rgba(0,0,0,0.1)', padding: 12, borderRadius: 12, marginBottom: 10 },
  verseText: { color: '#FFD700', fontSize: 15, textAlign: 'right', lineHeight: 24, fontWeight: '500' },
  verseFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 5 },
  verseInfo: { color: '#94a3b8', fontSize: 12 },
  deleteText: { color: '#ef4444', fontSize: 12, fontWeight: 'bold' },
  emptyText: { color: '#94a3b8', fontSize: 13, textAlign: 'center', lineHeight: 20 },

  actionRow: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  actionLabel: { fontSize: 15, textAlign: 'right' },

  logoutBtn: { backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: 15, borderRadius: 15, alignItems: 'center', borderWidth: 1, borderColor: '#ef4444' },
  logoutText: { color: '#ef4444', fontSize: 16, fontWeight: 'bold' },
  
  footerBranding: { textAlign: 'center', color: '#64748b', marginTop: 30, fontSize: 12 }
});