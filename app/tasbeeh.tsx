import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, ScrollView, Dimensions, StatusBar 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// 📿 قائمة الأذكار الخاصة بالسبحة
const TASBEEH_DATA = [
  { id: '1', text: 'سُبْحَانَ اللَّهِ', target: 33 },
  { id: '2', text: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { id: '3', text: 'اللَّهُ أَكْبَرُ', target: 34 },
  { id: '4', text: 'لَا إِلَهَ إِلَّا اللَّهُ', target: 100 },
  { id: '5', text: 'أَسْتَغْفِرُ اللَّهَ', target: 100 },
  { id: '6', text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', target: 100 },
  { id: '7', text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', target: 100 },
];

export default function TasbeehScreen() {
  const [currentCount, setCurrentCount] = useState(0);
  const [lifetimeCount, setLifetimeCount] = useState(0);
  const [selectedZikr, setSelectedZikr] = useState(TASBEEH_DATA[0]);

  // تحميل العداد التراكمي من الذاكرة
  useEffect(() => {
    const loadLifetimeCount = async () => {
      try {
        const saved = await AsyncStorage.getItem('lifetime_tasbeeh');
        if (saved) setLifetimeCount(parseInt(saved));
      } catch (e) { console.log(e); }
    };
    loadLifetimeCount();
  }, []);

  // دالة التسبيح الأساسية
  const handleTap = async () => {
    const newCount = currentCount + 1;
    setCurrentCount(newCount);
    
    const newLifetime = lifetimeCount + 1;
    setLifetimeCount(newLifetime);
    AsyncStorage.setItem('lifetime_tasbeeh', newLifetime.toString());

    // 📱 نظام الهزاز الذكي
    if (newCount === selectedZikr.target) {
      // هزة قوية عند الوصول للهدف (مثلاً 33)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (newCount % 100 === 0) {
      // هزة مميزة كل 100 تسبيحة
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      // هزة خفيفة مع كل ضغطة عادية
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  // تصفير العداد الحالي
  const resetCount = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setCurrentCount(0);
  };

  return (
    <LinearGradient colors={['#020617', '#0f172a', '#1e1b4b']} style={styles.full}>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />

        {/* 🌟 الهيدر */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>المسبحة الإلكترونية</Text>
          <MaterialCommunityIcons name="timer-sand" size={28} color="#fbbf24" />
        </View>

        {/* 🏆 العداد التراكمي (مجموع التسبيحات في حياة التطبيق) */}
        <View style={styles.lifetimeBox}>
          <Text style={styles.lifetimeLabel}>مجموع تسبيحاتك</Text>
          <Text style={styles.lifetimeNumber}>{lifetimeCount.toLocaleString()}</Text>
        </View>

        {/* 📜 شريط اختيار الذكر */}
        <View style={styles.zikrSelectorContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.zikrScroll} inverted>
            {TASBEEH_DATA.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                style={[styles.zikrChip, selectedZikr.id === item.id && styles.activeZikrChip]}
                onPress={() => {
                  setSelectedZikr(item);
                  setCurrentCount(0);
                  Haptics.selectionAsync();
                }}
              >
                <Text style={[styles.zikrChipText, selectedZikr.id === item.id && styles.activeZikrChipText]}>
                  {item.text}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 🔮 منطقة التسبيح الرئيسية (The Glowing Orb) */}
        <View style={styles.mainArea}>
          
          <Text style={styles.mainZikrText}>{selectedZikr.text}</Text>
          <Text style={styles.targetText}>الهدف: {selectedZikr.target}</Text>

          {/* زر التسبيح العملاق */}
          <TouchableOpacity activeOpacity={0.8} onPress={handleTap} style={styles.orbContainer}>
            <LinearGradient 
              colors={['#4f46e5', '#3b82f6', '#0ea5e9']} 
              style={styles.orbOuter}
            >
              <LinearGradient 
                colors={['#312e81', '#1e1b4b']} 
                style={styles.orbInner}
              >
                <Text style={styles.countText}>{currentCount}</Text>
              </LinearGradient>
            </LinearGradient>
          </TouchableOpacity>

        </View>

        {/* 🔄 زر التصفير */}
        <TouchableOpacity onPress={resetCount} style={styles.resetBtn}>
          <Ionicons name="refresh" size={24} color="#f87171" />
          <Text style={styles.resetText}>تصفير العداد</Text>
        </TouchableOpacity>

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  safe: { flex: 1 },
  
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },

  lifetimeBox: { alignItems: 'center', marginVertical: 10 },
  lifetimeLabel: { color: '#94a3b8', fontSize: 14, marginBottom: 5 },
  lifetimeNumber: { color: '#fbbf24', fontSize: 28, fontWeight: 'bold', textShadowColor: 'rgba(251, 191, 36, 0.4)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 10 },

  zikrSelectorContainer: { height: 60, marginTop: 15 },
  zikrScroll: { paddingHorizontal: 15, alignItems: 'center' },
  zikrChip: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, marginLeft: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  activeZikrChip: { backgroundColor: 'rgba(79, 70, 229, 0.2)', borderColor: '#4f46e5' },
  zikrChipText: { color: '#cbd5e1', fontSize: 15, fontWeight: 'bold' },
  activeZikrChipText: { color: '#FFF' },

  mainArea: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  mainZikrText: { color: '#FFF', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  targetText: { color: '#10b981', fontSize: 16, fontWeight: 'bold', marginBottom: 40 },

  // تصميم الدايرة السحرية (Orb)
  orbContainer: { 
    width: width * 0.7, 
    height: width * 0.7, 
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 20
  },
  orbOuter: {
    width: '100%',
    height: '100%',
    borderRadius: (width * 0.7) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15, // سُمك الإطار المضيء
  },
  orbInner: {
    width: '100%',
    height: '100%',
    borderRadius: (width * 0.7) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  countText: { color: '#FFF', fontSize: 70, fontWeight: 'bold' },

  resetBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 20, paddingBottom: 40 },
  resetText: { color: '#f87171', fontSize: 18, fontWeight: 'bold', marginLeft: 8 }
});