// app/quran.tsx
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function QuranIndexScreen() {
  const router = useRouter();
  const [surahs, setSurahs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // جلب الفهرس من الـ API أو من الذاكرة
  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const cached = await AsyncStorage.getItem('surahs_index');
        if (cached) {
          setSurahs(JSON.parse(cached));
          setLoading(false);
          return;
        }
        // سحب الفهرس كامل لأول مرة فقط
        const res = await axios.get('https://api.alquran.cloud/v1/surah');
        await AsyncStorage.setItem('surahs_index', JSON.stringify(res.data.data));
        setSurahs(res.data.data);
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };
    fetchSurahs();
  }, []);

  // دالة البحث الذكي
  const filteredSurahs = surahs.filter(surah => 
    surah.name.includes(searchQuery) || surah.englishName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* الرأس (Header) */}
      <LinearGradient colors={['#11998e', '#38ef7d']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={26} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>فهرس السور</Text>
        <View style={{ width: 45 }} />
      </LinearGradient>

      {/* شريط البحث */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#95A5A6" style={styles.searchIcon} />
        <TextInput 
          style={styles.searchInput}
          placeholder="ابحث عن اسم السورة..."
          textAlign="right"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#11998e" />
          <Text style={styles.loadingText}>جاري تحميل الفهرس...</Text>
        </View>
      ) : (
        /* قائمة السور */
        <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
          {filteredSurahs.map((surah) => (
            <TouchableOpacity 
              key={surah.number} 
              activeOpacity={0.7} 
              // بمجرد الضغط هنا هيروح يفتح صفحة السورة اللي برمجناها قبل كده!
              onPress={() => router.push(`/surah/${surah.number}`)} 
              style={styles.surahCard}
            >
              <View style={styles.surahInfo}>
                <Text style={styles.surahName}>{surah.name}</Text>
                <Text style={styles.surahDetails}>{surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • آياتها {surah.numberOfAyahs}</Text>
              </View>
              <View style={styles.surahNumberBox}>
                <Text style={styles.surahNumberText}>{surah.number}</Text>
              </View>
            </TouchableOpacity>
          ))}
          <View style={{height: 40}} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAF9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 15, borderBottomLeftRadius: 35, borderBottomRightRadius: 35, elevation: 8 },
  backBtn: { backgroundColor: 'rgba(255,255,255,0.25)', padding: 10, borderRadius: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', margin: 20, paddingHorizontal: 15, borderRadius: 20, elevation: 3, borderWidth: 1, borderColor: '#F0F0F0' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, height: 50, fontSize: 16, fontFamily: 'System' },
  
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 15, fontSize: 16, color: '#2C3E50', fontWeight: 'bold' },

  listContainer: { paddingHorizontal: 20 },
  surahCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 20, marginBottom: 15, elevation: 3, borderWidth: 1, borderColor: '#E8F5E9' },
  surahInfo: { flex: 1, alignItems: 'flex-end', paddingRight: 15 },
  surahName: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', marginBottom: 5 },
  surahDetails: { fontSize: 13, color: '#7F8C8D' },
  surahNumberBox: { width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#E8F5E9', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#11998e' },
  surahNumberText: { fontSize: 16, fontWeight: 'bold', color: '#11998e' }
});