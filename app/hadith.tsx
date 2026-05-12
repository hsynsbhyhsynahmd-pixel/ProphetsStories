import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Clipboard, Share 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

// استيراد البيانات
import { HADITH_DATA } from './hadithData';

export default function HadithScreen() {
  const [search, setSearch] = useState('');

  // فلترة الأحاديث بناءً على البحث
  const filteredHadith = HADITH_DATA.filter(item => 
    item.title.includes(search) || item.text.includes(search)
  );

  // دالة نسخ الحديث
  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    alert('تم نسخ الحديث بنجاح');
  };

  // دالة مشاركة الحديث
  const onShare = async (text: string) => {
    try {
      await Share.share({ message: text });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <LinearGradient colors={['#0f172a', '#1e1b4b']} style={styles.full}>
      <SafeAreaView style={styles.safe}>
        
        {/* الهيدر */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>الأحاديث النبوية</Text>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="book-open-variant" size={28} color="#8b5cf6" />
          </View>
        </View>

        {/* بار البحث */}
        <View style={styles.searchContainer}>
          <TextInput 
            style={styles.searchInput}
            placeholder="ابحث عن حديث..."
            placeholderTextColor="#94a3b8"
            value={search}
            onChangeText={setSearch}
          />
          <Ionicons name="search" size={20} color="#94a3b8" style={styles.searchIcon} />
        </View>

        {/* قائمة الأحاديث */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {filteredHadith.map((item) => (
            <View key={item.id} style={styles.hadithCard}>
              <View style={styles.cardHeader}>
                <View style={styles.sourceBadge}>
                  <Text style={styles.sourceTxt}>{item.source}</Text>
                </View>
                <Text style={styles.hadithTitle}>{item.title}</Text>
              </View>

              <Text style={styles.hadithText}>"{item.text}"</Text>
              
              <Text style={styles.narratorTxt}>رواه {item.narrator}</Text>

              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => onShare(item.text)} style={styles.actionBtn}>
                  <Ionicons name="share-social-outline" size={22} color="#8b5cf6" />
                  <Text style={styles.actionTxt}>مشاركة</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => copyToClipboard(item.text)} style={styles.actionBtn}>
                  <Ionicons name="copy-outline" size={22} color="#8b5cf6" />
                  <Text style={styles.actionTxt}>نسخ الحديث</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {filteredHadith.length === 0 && (
            <Text style={styles.noResult}>عذراً، لم نجد نتائج لبحثك..</Text>
          )}
        </ScrollView>

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  safe: { flex: 1 },
  headerRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  headerIcon: { width: 45, alignItems: 'center' },

  searchContainer: { marginHorizontal: 20, marginBottom: 20, position: 'relative' },
  searchInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, padding: 15, paddingRight: 45, color: '#FFF', textAlign: 'right', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  searchIcon: { position: 'absolute', right: 15, top: 16 },

  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  hadithCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 25, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sourceBadge: { backgroundColor: 'rgba(139, 92, 246, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  sourceTxt: { color: '#8b5cf6', fontSize: 11, fontWeight: 'bold' },
  hadithTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF', textAlign: 'right' },
  hadithText: { fontSize: 19, color: '#e2e8f0', textAlign: 'center', lineHeight: 32, marginVertical: 15, fontStyle: 'italic' },
  narratorTxt: { color: '#94a3b8', fontSize: 13, textAlign: 'left', marginBottom: 15 },
  
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 15, justifyContent: 'space-around' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionTxt: { color: '#8b5cf6', marginLeft: 8, fontWeight: 'bold', fontSize: 14 },
  noResult: { color: '#94a3b8', textAlign: 'center', marginTop: 50, fontSize: 16 }
});