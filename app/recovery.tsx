import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Dimensions, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';

// 👇 استدعاء البيانات من ملف النصائح اللي عملناه 👇
import { TIPS_DATA } from './tipsData'; 

const { width } = Dimensions.get('window');

export default function TipsScreen() {
  const [selectedCategory, setSelectedCategory] = useState('الكل');

  // استخراج الأقسام الفريدة من الملف
  const categories = ['الكل', ...new Set(TIPS_DATA.map(item => item.category))];

  // تصفية النصائح بناءً على القسم المختار
  const filteredTips = selectedCategory === 'الكل' 
    ? TIPS_DATA 
    : TIPS_DATA.filter(item => item.category === selectedCategory);

  const onShare = async (tip: any) => {
    try {
      await Share.share({
        message: `💡 نصيحة من تطبيق يقين الإيمان:\n\n*${tip.title}*\n${tip.content}\n\n#يقين_الإيمان #حياة_أفضل`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const renderTipCard = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <LinearGradient 
        colors={['#ffffff', '#f8fafc']} 
        style={styles.cardGradient}
      >
        <View style={styles.cardHeader}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.category}</Text>
          </View>
          <TouchableOpacity onPress={() => onShare(item)}>
            <Ionicons name="share-outline" size={22} color="#6366f1" />
          </TouchableOpacity>
        </View>

        <Text style={styles.tipTitle}>{item.title}</Text>
        <Text style={styles.tipContent}>{item.content}</Text>

        <View style={styles.cardFooter}>
           <FontAwesome5 name="lightbulb" size={16} color="#fbbf24" />
           <Text style={styles.footerHint}>نصيحة لليوم</Text>
        </View>
      </LinearGradient>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0f172a', '#1e1b4b']} style={styles.full}>
        <SafeAreaView style={styles.safe}>
          
          {/* الهيدر */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-forward" size={28} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>كنز النصائح</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* شريط الفلاتر (الأقسام) */}
          <View>
            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              inverted // عشان يبدأ من اليمين للشمال
              contentContainerStyle={styles.filterList}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={[styles.filterBtn, selectedCategory === item && styles.activeFilter]}
                  onPress={() => setSelectedCategory(item)}
                >
                  <Text style={[styles.filterText, selectedCategory === item && styles.activeFilterText]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>

          {/* قائمة النصائح */}
          <FlatList
            data={filteredTips}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderTipCard}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.emptyText}>لا يوجد نصائح في هذا القسم حالياً</Text>
            }
          />

        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  full: { flex: 1 },
  safe: { flex: 1 },
  
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 10, marginBottom: 20 },
  backBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 15 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },

  filterList: { paddingHorizontal: 20, marginBottom: 20 },
  filterBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', marginLeft: 10, borderWeight: 1, borderColor: 'rgba(255,255,255,0.1)' },
  activeFilter: { backgroundColor: '#4f46e5' },
  filterText: { color: '#94a3b8', fontWeight: 'bold' },
  activeFilterText: { color: '#FFF' },

  listContainer: { paddingHorizontal: 20, paddingBottom: 40 },
  card: { marginBottom: 20, borderRadius: 25, elevation: 8, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10 },
  cardGradient: { padding: 20, borderRadius: 25 },
  cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  badge: { backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  badgeText: { color: '#6366f1', fontSize: 12, fontWeight: 'bold' },
  
  tipTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b', textAlign: 'right', marginBottom: 10 },
  tipContent: { fontSize: 16, color: '#475569', textAlign: 'right', lineHeight: 26, marginBottom: 15 },
  
  cardFooter: { flexDirection: 'row-reverse', alignItems: 'center', paddingTop: 15, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  footerHint: { color: '#94a3b8', fontSize: 12, marginRight: 8, fontWeight: 'bold' },
  emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 50, fontSize: 16 }
});