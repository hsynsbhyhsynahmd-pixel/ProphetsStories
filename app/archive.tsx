// app/archive.tsx
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ArchiveScreen() {
  const router = useRouter();
  const [lastRead, setLastRead] = useState<any>(null);
  const [bookmarks, setBookmarks] = useState<any[]>([]);

  useEffect(() => {
    loadArchiveData();
  }, []);

  const loadArchiveData = async () => {
    const history = await AsyncStorage.getItem('lastRead');
    const saved = await AsyncStorage.getItem('bookmarks');
    if (history) setLastRead(JSON.parse(history));
    if (saved) setBookmarks(JSON.parse(saved));
  };

  const deleteBookmark = async (id: string) => {
    const updated = bookmarks.filter(b => b.id !== id);
    setBookmarks(updated);
    await AsyncStorage.setItem('bookmarks', JSON.stringify(updated));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#2c3e50', '#000000']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="chevron-forward" size={28} color="#FFF" /></TouchableOpacity>
        <Text style={styles.headerTitle}>الأرشيف الشخصي</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content}>
        {/* قسم آخر سورة تم فتحها */}
        <Text style={styles.sectionTitle}>آخر ما تصفحت</Text>
        {lastRead ? (
          <TouchableOpacity style={styles.historyCard} onPress={() => router.push(`/surah/${lastRead.surahId}`)}>
            <View style={styles.cardIcon}><FontAwesome5 name="history" size={20} color="#11998e" /></View>
            <View style={{ flex: 1, marginRight: 15 }}>
              <Text style={styles.surahName}>سورة {lastRead.surahName}</Text>
              <Text style={styles.dateText}>تاريخ القراءة: {lastRead.time}</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#CCC" />
          </TouchableOpacity>
        ) : (
          <Text style={styles.emptyText}>لا يوجد سجل قراءة حالياً</Text>
        )}

        {/* قسم الآيات المحفوظة */}
        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>الآيات المحفوظة</Text>
        {bookmarks.length > 0 ? (
          bookmarks.map((item) => (
            <View key={item.id} style={styles.bookmarkCard}>
              <View style={styles.bookmarkHeader}>
                <Text style={styles.bookmarkInfo}>سورة {item.surahName} - آية {item.ayahNumber}</Text>
                <TouchableOpacity onPress={() => deleteBookmark(item.id)}><Ionicons name="trash" size={20} color="#FF4B2B" /></TouchableOpacity>
              </View>
              <Text style={styles.bookmarkText} numberOfLines={2}>{item.text}</Text>
              <TouchableOpacity 
                style={styles.goBtn} 
                onPress={() => router.push({ pathname: `/surah/${item.surahId}`, params: { scrollToAyah: item.ayahNumber } })}
              >
                <Text style={styles.goBtnText}>انتقال للآية</Text>
                <Ionicons name="arrow-back" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>لم تقم بحفظ أي آيات في الأرشيف بعد</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 25, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  backBtn: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 15 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  content: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', textAlign: 'right', marginBottom: 15 },
  historyCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, flexDirection: 'row-reverse', alignItems: 'center', elevation: 3 },
  cardIcon: { backgroundColor: '#F0F9F8', padding: 12, borderRadius: 15 },
  surahName: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', textAlign: 'right' },
  dateText: { fontSize: 13, color: '#7F8C8D', textAlign: 'right' },
  bookmarkCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, marginBottom: 15, elevation: 3 },
  bookmarkHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 10 },
  bookmarkInfo: { fontSize: 14, fontWeight: 'bold', color: '#11998e' },
  bookmarkText: { fontSize: 16, color: '#444', textAlign: 'right', lineHeight: 26, marginBottom: 15 },
  goBtn: { backgroundColor: '#11998e', flexDirection: 'row-reverse', alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 12, alignItems: 'center', gap: 5 },
  goBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 20, fontSize: 16 }
});