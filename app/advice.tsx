import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Share, Clipboard, ToastAndroid, Platform 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

// داتا "كنز النصائح" حطيتها لك هنا جوه الملف عشان تضمن إنها تظهر 
const ADVICE_DATA = [
  {
    id: '1',
    title: 'كنوز الصلاة',
    text: 'إذا أردت أن يكلمك الله فادخل في الصلاة، وإذا أردت أن تكلم الله فادخل في الصلاة، ففيها سر الراحة وجنة الدنيا.',
    category: 'إيمانيات'
  },
  {
    id: '2',
    title: 'نصيحة ذهبية للوقت',
    text: 'الوقت هو رأس مالك الحقيقي، لا تنفقه في القيل والقال، بل اجعل كل دقيقة تقربك من هدفك ومن خالقك.',
    category: 'تطوير الذات'
  },
  {
    id: '3',
    title: 'سر البركة',
    text: 'الصدقة تطفئ غضب الرب وتفتح أبواب الرزق المغلقة. اجعل لك خبيئة من عمل صالح لا يعلمها إلا الله.',
    category: 'إيمانيات'
  },
  {
    id: '4',
    title: 'جبر الخواطر',
    text: 'من سار بين الناس جابراً للخواطر، أدركه الله في جوف المخاطر. كن بلسماً لجروح الناس تكن الأقرب لقلوبهم.',
    category: 'أخلاقيات'
  },
  {
    id: '5',
    title: 'راحة البال',
    text: 'اعتزل ما يؤذيك، ولا تلتفت لما مضى. الرزق بيد الله، والقضاء مكتوب، فما لك وللهَمّ؟',
    category: 'نفسية'
  }
];

export default function AdviceScreen() {
  const [search, setSearch] = useState('');

  const filteredAdvice = ADVICE_DATA.filter(item => 
    item.title.includes(search) || item.text.includes(search) || item.category.includes(search)
  );

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    if (Platform.OS === 'android') ToastAndroid.show('تم النسخ بنجاح', ToastAndroid.SHORT);
  };

  const onShare = async (text: string) => {
    try { await Share.share({ message: text }); } catch (error) { console.log(error); }
  };

  return (
    <LinearGradient colors={['#020617', '#0f172a']} style={styles.full}>
      <SafeAreaView style={styles.safe}>
        
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>كنز النصائح</Text>
          <View style={styles.goldCircle}>
            <MaterialCommunityIcons name="treasure-chest" size={26} color="#fbbf24" />
          </View>
        </View>

        <View style={styles.searchContainer}>
          <TextInput 
            style={styles.searchInput}
            placeholder="ابحث عن نصيحة..."
            placeholderTextColor="#64748b"
            value={search}
            onChangeText={setSearch}
            textAlign="right"
          />
          <Ionicons name="search" size={20} color="#fbbf24" style={styles.searchIcon} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {filteredAdvice.map((item) => (
            <View key={item.id} style={styles.adviceCard}>
              <View style={styles.cardHeader}>
                <View style={styles.categoryBadge}><Text style={styles.categoryText}>{item.category}</Text></View>
                <Text style={styles.adviceTitle}>{item.title}</Text>
              </View>
              <Text style={styles.adviceText}>{item.text}</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => onShare(item.text)} style={styles.actionBtn}>
                  <Ionicons name="share-social-outline" size={22} color="#fbbf24" />
                  <Text style={styles.actionLabel}>مشاركة</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => copyToClipboard(item.text)} style={styles.actionBtn}>
                  <Ionicons name="copy-outline" size={22} color="#fbbf24" />
                  <Text style={styles.actionLabel}>نسخ</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 }, safe: { flex: 1 },
  headerRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  backBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  goldCircle: { width: 45, height: 45, borderRadius: 22, backgroundColor: 'rgba(251, 191, 36, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.3)' },
  searchContainer: { marginHorizontal: 20, marginBottom: 20, position: 'relative' },
  searchInput: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 18, padding: 15, paddingRight: 45, color: '#FFF', borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.1)' },
  searchIcon: { position: 'absolute', right: 15, top: 16 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  adviceCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 25, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  categoryBadge: { backgroundColor: 'rgba(251, 191, 36, 0.1)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  categoryText: { color: '#fbbf24', fontSize: 12, fontWeight: 'bold' },
  adviceTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF', textAlign: 'right' },
  adviceText: { fontSize: 17, color: '#cbd5e1', textAlign: 'right', lineHeight: 28, marginBottom: 20 },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 15, justifyContent: 'space-around' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionLabel: { color: '#fbbf24', marginLeft: 8, fontSize: 14, fontWeight: 'bold' }
});