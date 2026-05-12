import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

const adhkarData = {
  morning: [
    { id: 1, text: "اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ لاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ...", count: 1 },
    { id: 2, text: "رَضِيتُ بِاللَّهِ رَبَّاً، وَبِالْإِسْلَامِ دِيناً، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيّاً.", count: 3 }
  ],
  evening: [
    { id: 3, text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ لا إِلَهَ إِلا اللَّهُ...", count: 1 },
    { id: 4, text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ...", count: 3 }
  ]
};

export default function AdhkarScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'morning' | 'evening'>('morning');
  const [counts, setCounts] = useState<any>({}); // حفظ العدادات

  const currentAdhkar = activeTab === 'morning' ? adhkarData.morning : adhkarData.evening;

  // دالة لتقليل العداد عند الضغط
  const handlePress = (id: number, maxCount: number) => {
    const currentCount = counts[id] || 0;
    if (currentCount < maxCount) {
      setCounts({ ...counts, [id]: currentCount + 1 });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <LinearGradient colors={['#11998e', '#38ef7d']} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-forward" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>أذكار المسلم</Text>
          <View style={{width: 28}} />
        </View>

        <View style={styles.tabsContainer}>
          <TouchableOpacity style={[styles.tab, activeTab === 'morning' && styles.activeTab]} onPress={() => setActiveTab('morning')}>
            <FontAwesome5 name="sun" size={20} color={activeTab === 'morning' ? '#11998e' : '#FFF'} />
            <Text style={[styles.tabText, activeTab === 'morning' && styles.activeTabText]}>الصباح</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.tab, activeTab === 'evening' && styles.activeTab]} onPress={() => setActiveTab('evening')}>
            <FontAwesome5 name="moon" size={20} color={activeTab === 'evening' ? '#11998e' : '#FFF'} />
            <Text style={[styles.tabText, activeTab === 'evening' && styles.activeTabText]}>المساء</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.listContainer}>
        {currentAdhkar.map((item) => {
          const currentProgress = counts[item.id] || 0;
          const isDone = currentProgress >= item.count;

          return (
            <TouchableOpacity key={item.id} activeOpacity={0.8} onPress={() => handlePress(item.id, item.count)}>
              <View style={[styles.dhikrCard, isDone && styles.dhikrCardDone]}>
                <Text style={styles.dhikrText}>{item.text}</Text>
                <View style={styles.dhikrFooter}>
                  <Text style={styles.countText}>
                    {isDone ? 'تم الانتهاء' : `اضغط للتسبيح (${currentProgress}/${item.count})`}
                  </Text>
                  {isDone && <Ionicons name="checkmark-circle" size={24} color="#11998e" />}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F6' },
  header: { paddingTop: 20, paddingBottom: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 10 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 25 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#FFF' },
  backBtn: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 15 },
  tabsContainer: { flexDirection: 'row-reverse', justifyContent: 'center', gap: 15 },
  tab: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  activeTab: { backgroundColor: '#FFF', borderColor: '#FFF' },
  tabText: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  activeTabText: { color: '#11998e' },
  listContainer: { padding: 20, paddingBottom: 50 },
  dhikrCard: { backgroundColor: '#FFF', padding: 25, borderRadius: 20, marginBottom: 15, elevation: 4 },
  dhikrCardDone: { backgroundColor: '#E8F8F5', opacity: 0.8 },
  dhikrText: { fontSize: 20, lineHeight: 36, color: '#2C3E50', textAlign: 'center', fontWeight: '600', marginBottom: 15 },
  dhikrFooter: { flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: '#EEE', paddingTop: 15 },
  countText: { fontSize: 16, fontWeight: 'bold', color: '#7F8C8D' }
});