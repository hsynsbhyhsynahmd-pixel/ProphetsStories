import React, { useState } from 'react';
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// الاستدعاء المباشر للملف اللي جنبه في نفس الفولدر
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AZKAR_STORE } from './azkarStore';

const { width } = Dimensions.get('window');

export default function AzkarScreen() {
  const router = useRouter();
  const [selectedCat, setSelectedCat] = useState<any>(null);
  const [counters, setCounters] = useState<any>({});

  const incrementCount = (id: string, max: number) => {
    const current = counters[id] || 0;
    if (current < max) {
      setCounters({ ...counters, [id]: current + 1 });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const backToMain = () => {
    setSelectedCat(null);
    setCounters({});
  };

  // شاشة تفاصيل الأذكار
  if (selectedCat) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#FDFBF7', '#E8F5E9']} style={styles.full}>
          <SafeAreaView style={styles.safe}>
            <View style={styles.header}>
              <TouchableOpacity onPress={backToMain}>
                <Ionicons name="arrow-forward-circle" size={45} color="#2E7D32" />
              </TouchableOpacity>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.headerTitle}>{selectedCat.category}</Text>
                <Text style={styles.headerSub}>{selectedCat.time}</Text>
              </View>
            </View>

            <FlatList
              data={selectedCat.items}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: 20 }}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  activeOpacity={0.9}
                  onPress={() => incrementCount(item.id, item.count)}
                  style={[styles.azkarCard, (counters[item.id] === item.count) && styles.doneCard]}
                >
                  <Text style={styles.azkarText}>{item.text}</Text>
                  <View style={styles.cardFooter}>
                    <View style={styles.fadlBox}>
                      <Text style={styles.fadlText}>💡 {item.fadl}</Text>
                    </View>
                    <View style={[styles.counterBadge, (counters[item.id] === item.count) && {backgroundColor: '#4CAF50'}]}>
                      <Text style={styles.counterLabel}>
                        {counters[item.id] || 0} / {item.count}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            />
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  // الشاشة الرئيسية للأقسام
  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FDFBF7', '#E0F2F1']} style={styles.full}>
        <SafeAreaView style={styles.safe}>
          {/* زرار الرجوع */}
          <View style={styles.backButtonContainer}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-forward" size={26} color="#2E7D32" />
              <Text style={styles.backButtonText}>رجوع</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.topArea}>
            <Text style={styles.mainTitle}>موسوعة الأذكار</Text>
            <Text style={styles.mainHint}>اضغط على القسم للبدء في القراءة</Text>
          </View>

          <FlatList
            data={AZKAR_STORE}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 20 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.categoryCard} onPress={() => setSelectedCat(item)}>
                <View style={styles.iconCircle}>
                  <MaterialCommunityIcons name={item.icon as any} size={35} color="#2E7D32" />
                </View>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{item.category}</Text>
                  <Text style={styles.categorySub}>{item.items.length} أذكار شاملة</Text>
                </View>
                <Ionicons name="chevron-back" size={20} color="#BDBDBD" />
              </TouchableOpacity>
            )}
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
  
  // زرار الرجوع
  backButtonContainer: { paddingHorizontal: 20, paddingTop: 10 },
  backButton: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#FFF', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 15, alignSelf: 'flex-start', elevation: 3 },
  backButtonText: { color: '#2E7D32', fontSize: 16, fontWeight: 'bold', marginRight: 8 },
  
  topArea: { alignItems: 'center', marginTop: 15, marginBottom: 10 },
  mainTitle: { fontSize: 34, fontWeight: 'bold', color: '#1B5E20' },
  mainHint: { fontSize: 15, color: '#66BB6A', marginTop: 5 },
  categoryCard: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 25, marginBottom: 15, elevation: 4 },
  iconCircle: { width: 65, height: 65, borderRadius: 22, backgroundColor: '#E8F5E9', justifyContent: 'center', alignItems: 'center' },
  categoryInfo: { flex: 1, marginRight: 15 },
  categoryName: { fontSize: 19, fontWeight: 'bold', color: '#2E7D32', textAlign: 'right' },
  categorySub: { fontSize: 12, color: '#9E9E9E', textAlign: 'right' },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  headerTitle: { fontSize: 25, fontWeight: 'bold', color: '#1B5E20' },
  headerSub: { fontSize: 12, color: '#66BB6A' },
  azkarCard: { backgroundColor: '#FFF', borderRadius: 30, padding: 25, marginBottom: 15, elevation: 3 },
  doneCard: { backgroundColor: '#F1F8E9', borderColor: '#4CAF50', borderWidth: 1 },
  azkarText: { fontSize: 22, color: '#37474F', textAlign: 'center', lineHeight: 42, fontWeight: '600' },
  cardFooter: { marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#F5F5F5', alignItems: 'center' },
  fadlBox: { backgroundColor: '#F9FBE7', padding: 12, borderRadius: 15, width: '100%', marginBottom: 15 },
  fadlText: { fontSize: 13, color: '#78909C', textAlign: 'right', fontStyle: 'italic' },
  counterBadge: { backgroundColor: '#2E7D32', paddingHorizontal: 30, paddingVertical: 10, borderRadius: 25 },
  counterLabel: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});