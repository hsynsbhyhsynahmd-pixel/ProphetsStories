// app/quran.tsx
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 2;

export default function QuranIndexScreen() {
  const router = useRouter();
  const [surahs, setSurahs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        const cached = await AsyncStorage.getItem('surahs_index');
        if (cached) {
          setSurahs(JSON.parse(cached));
          setLoading(false);
          return;
        }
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

  const filteredSurahs = surahs.filter(surah => 
    surah.name.includes(searchQuery) || surah.englishName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient colors={['#11998e', '#38ef7d']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={26} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>فهرس السور</Text>
        <View style={{ width: 45 }} />
      </LinearGradient>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#95A5A6" style={styles.searchIcon} />
        <TextInput 
          style={styles.searchInput}
          placeholder="ابحث عن اسم السورة..."
          placeholderTextColor="#95A5A6"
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
        <ScrollView contentContainerStyle={styles.gridContainer} showsVerticalScrollIndicator={false}>
          {filteredSurahs.map((surah) => (
            <TouchableOpacity 
              key={surah.number} 
              activeOpacity={0.8} 
              onPress={() => router.push(`/surah/${surah.number}` as any)} 
              style={styles.surahCard}
            >
              <View style={styles.cardTopRow}>
                <View style={styles.surahNumberBox}>
                  <Text style={styles.surahNumberText}>{surah.number}</Text>
                </View>
                <View style={styles.surahNameContainer}>
                  <Text style={styles.surahName}>{surah.name}</Text>
                  <Text style={styles.surahEnglish}>{surah.englishName}</Text>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.surahDetails}>
                <Text style={styles.detailText}>{surah.revelationType === 'Meccan' ? '🕋 مكية' : '🕌 مدنية'}</Text>
                <Text style={styles.detailText}>{surah.numberOfAyahs} آية</Text>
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
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20, 
    paddingTop: 15, 
    borderBottomLeftRadius: 35, 
    borderBottomRightRadius: 35, 
    elevation: 8 
  },
  backBtn: { backgroundColor: 'rgba(255,255,255,0.25)', padding: 10, borderRadius: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  
  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    margin: 20, 
    marginBottom: 10,
    paddingHorizontal: 15, 
    borderRadius: 20, 
    elevation: 3, 
    borderWidth: 1, 
    borderColor: '#E8F5E9' 
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, height: 50, fontSize: 16, color: '#2C3E50' },
  
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 15, fontSize: 16, color: '#2C3E50', fontWeight: 'bold' },

  gridContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    paddingHorizontal: 20,
    paddingTop: 10,
    justifyContent: 'space-between'
  },
  surahCard: { 
    width: CARD_WIDTH,
    backgroundColor: '#FFF', 
    padding: 14, 
    borderRadius: 20, 
    marginBottom: 15, 
    elevation: 4, 
    borderWidth: 1, 
    borderColor: '#E8F5E9',
  },
  cardTopRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  surahNumberBox: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    backgroundColor: '#E8F5E9', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 2, 
    borderColor: '#11998e',
  },
  surahNumberText: { fontSize: 16, fontWeight: 'bold', color: '#11998e' },
  surahNameContainer: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  surahName: {
    fontSize: 17,
    fontWeight: 'bold', 
    color: '#2C3E50', 
    textAlign: 'right',
  },
  surahEnglish: {
    fontSize: 11,
    color: '#7F8C8D',
    textAlign: 'right',
    marginTop: 2,
  },
  divider: {
    width: '80%',
    height: 1,
    backgroundColor: '#E8F5E9',
    marginVertical: 8
  },
  surahDetails: { 
    flexDirection: 'row', 
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 5
  },
  detailText: { 
    fontSize: 11, 
    color: '#11998e',
    fontWeight: '600'
  }
});
