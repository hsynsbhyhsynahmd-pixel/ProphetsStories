import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

// الداتا حطيناها هنا جوه نفس الملف عشان متختفيش أبداً
const HADITH_DATA = [
  { id: '1', title: 'الأعمال بالنيات', text: 'إنَّما الأَعْمَالُ بالنِّيَّاتِ، وإنَّما لِكُلِّ امْرِئٍ ما نَوَى، فمَن كانتْ هِجْرَتُهُ إلى اللَّهِ ورَسولِهِ، فَهِجْرَتُهُ إلى اللَّهِ ورَسولِهِ، ومَن كانتْ هِجْرَتُهُ لِدُنْيا يُصِيبُها، أوِ امْرَأَةٍ يَنْكِحُها، فَهِجْرَتُهُ إلى ما هاجَرَ إلَيْهِ.', narrator: 'عمر بن الخطاب', source: 'البخاري ومسلم' },
  { id: '2', title: 'أركان الإسلام', text: 'بُنِيَ الإسْلامُ علَى خَمْسٍ: شَهادَةِ أنْ لا إلَهَ إلَّا اللَّهُ وأنَّ مُحَمَّدًا رَسولُ اللَّهِ، وإقامِ الصَّلاةِ، وإيتاءِ الزَّكاةِ، والحَجِّ، وصَوْمِ رَمَضانَ.', narrator: 'عبدالله بن عمر', source: 'البخاري ومسلم' },
  { id: '3', title: 'الإيمان والإسلام والإحسان', text: 'الإيمانُ أنْ تُؤْمِنَ باللَّهِ، ومَلائِكَتِهِ، وكُتُبِهِ، ورُسُلِهِ، واليَومِ الآخِرِ، وتُؤْمِنَ بالقَدَرِ خَيْرِهِ وشَرِّهِ.', narrator: 'عمر بن الخطاب', source: 'صحيح مسلم' },
  { id: '4', title: 'أحب الكلام إلى الله', text: 'أَحَبُّ الكَلامِ إلى اللهِ أرْبَعٌ: سُبْحانَ اللهِ، والْحَمْدُ لِلَّهِ، ولا إلَهَ إلَّا اللهُ، واللَّهُ أكْبَرُ، لا يَضُرُّكَ بأَيِّهِنَّ بَدأتَ.', narrator: 'سمرة بن جندب', source: 'صحيح مسلم' },
  { id: '5', title: 'من سلك طريقاً للعلم', text: 'مَن سَلَكَ طَرِيقًا يَلْتَمِسُ فيه عِلْمًا، سَهَّلَ اللَّهُ له به طَرِيقًا إلى الجَنَّةِ.', narrator: 'أبو هريرة', source: 'صحيح مسلم' },
  { id: '6', title: 'خيركم من تعلم القرآن', text: 'خَيْرُكُمْ مَن تَعَلَّمَ القُرْآنَ وعَلَّمَهُ.', narrator: 'عثمان بن عفان', source: 'صحيح البخاري' },
  { id: '7', title: 'الكلمة الطيبة صدقة', text: 'والكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ، وكُلُّ خُطْوَةٍ تَمْشِيها إلى الصَّلاةِ صَدَقَةٌ، وتُمِيطُ الأذَى عَنِ الطَّرِيقِ صَدَقَةٌ.', narrator: 'أبو هريرة', source: 'البخاري ومسلم' },
  { id: '8', title: 'الدين النصيحة', text: 'الدِّينُ النَّصِيحَةُ. قُلْنَا: لِمَنْ؟ قَالَ: لِلَّهِ وَلِكِتَابِهِ وَلِرَسُولِهِ وَلِأَئِمَّةِ الْمُسْلِمِينَ وَعَامَّتِهِمْ.', narrator: 'تميم الداري', source: 'صحيح مسلم' },
  { id: '9', title: 'الاستقامة', text: 'قُلْ: آمَنْتُ باللَّهِ، ثُمَّ اسْتَقِمْ.', narrator: 'سفيان بن عبدالله', source: 'صحيح مسلم' },
  { id: '10', title: 'البر حسن الخلق', text: 'البِرُّ حُسْنُ الخُلُقِ، والإِثْمُ ما حاكَ في نَفْسِكَ، وكَرِهْتَ أنْ يَطَّلِعَ عليه النَّاسُ.', narrator: 'النواس بن سمعان', source: 'صحيح مسلم' },
  { id: '11', title: 'تحريم الظلم', text: 'قال الله تعالى: يَا عِبَادِي إِنِّي حَرَّمْتُ الظُّلْمَ عَلَى نَفْسِي وَجَعَلْتُهُ بَيْنَكُمْ مُحَرَّمًا فَلَا تَظَالَمُوا.', narrator: 'أبو ذر الغفاري', source: 'صحيح مسلم' },
  { id: '12', title: 'أحب الأعمال إلى الله', text: 'أَحَبُّ الأعْمالِ إلى اللهِ أدْوَمُها وإنْ قَلَّ.', narrator: 'عائشة رضي الله عنها', source: 'البخاري ومسلم' },
  { id: '13', title: 'حق المسلم على المسلم', text: 'حَقُّ المُسْلِمِ علَى المُسْلِمِ سِتٌّ: إذا لَقِيتَهُ فَسَلِّمْ عليه، وإذا دَعاكَ فأجِبْهُ، وإذا اسْتَنْصَحَكَ فانْصَحْ له، وإذا عَطَسَ فَحَمِدَ اللَّهَ فَشَمِّتْهُ، وإذا مَرِضَ فَعُدْهُ، وإذا ماتَ فاتَّبِعْهُ.', narrator: 'أبو هريرة', source: 'صحيح مسلم' },
  { id: '14', title: 'النهي عن الغضب', text: 'أنَّ رَجُلًا قالَ للنبيِّ صَلَّى اللهُ عليه وسلَّمَ: أَوْصِنِي، قالَ: لا تَغْضَبْ. فَرَدَّدَ مِرَارًا، قالَ: لا تَغْضَبْ.', narrator: 'أبو هريرة', source: 'صحيح البخاري' },
  { id: '15', title: 'التيسير وعدم التعسير', text: 'يَسِّرُوا ولا تُعَسِّرُوا، وبَشِّرُوا ولا تُنَفِّرُوا.', narrator: 'أنس بن مالك', source: 'البخاري ومسلم' },
  { id: '16', title: 'الحياء من الإيمان', text: 'الحَياءُ لا يَأْتي إلَّا بخَيْرٍ.', narrator: 'عمران بن حصين', source: 'البخاري ومسلم' },
  { id: '17', title: 'إماطة الأذى', text: 'لقَدْ رَأَيْتُ رَجُلًا يَتَقَلَّبُ في الجَنَّةِ، في شَجَرَةٍ قَطَعَها مِن ظَهْرِ الطَّرِيقِ، كانَتْ تُؤْذِي النَّاسَ.', narrator: 'أبو هريرة', source: 'صحيح مسلم' },
  { id: '18', title: 'فضل الصدقة', text: 'ما نَقَصَتْ صَدَقَةٌ مِن مالٍ، وما زادَ اللَّهُ عَبْدًا بعَفْوٍ إلَّا عِزًّا، وما تَواضَعَ أحَدٌ لِلَّهِ إلَّا رَفَعَهُ اللَّهُ.', narrator: 'أبو هريرة', source: 'صحيح مسلم' },
  { id: '19', title: 'المؤمن القوي', text: 'المُؤْمِنُ القويُّ خَيْرٌ وأَحَبُّ إلى اللهِ مِنَ المُؤْمِنِ الضَّعِيفِ، وفي كُلٍّ خَيْرٌ.', narrator: 'أبو هريرة', source: 'صحيح مسلم' },
  { id: '20', title: 'علامة النفاق', text: 'آيةُ المُنافِقِ ثَلاثٌ: إذا حَدَّثَ كَذَبَ، وإذا وعَدَ أخْلَفَ، وإذا اؤْتُمِنَ خانَ.', narrator: 'أبو هريرة', source: 'البخاري ومسلم' },
  { id: '21', title: 'الظلم ظلمات', text: 'اتَّقُوا الظُّلْمَ، فإنَّ الظُّلْمَ ظُلُماتٌ يَومَ القِيامَةِ.', narrator: 'جابر بن عبدالله', source: 'صحيح مسلم' },
  { id: '22', title: 'من غشنا فليس منا', text: 'مَن حَمَلَ علينا السِّلاحَ فليسَ مِنَّا، ومَن غَشَّنا فليسَ مِنَّا.', narrator: 'أبو هريرة', source: 'صحيح مسلم' },
  { id: '23', title: 'فضل الصلاة على النبي', text: 'مَن صَلَّى عَلَيَّ واحِدَةً صَلَّى اللَّهُ عليه عَشْرًا.', narrator: 'أبو هريرة', source: 'صحيح مسلم' },
  { id: '24', title: 'كفارة المجلس', text: 'مَن جلسَ في مجلِسٍ فَكثُرَ فيهِ لغطُهُ ، فقالَ قبلَ أن يقومَ من مجلسِهِ ذلِكَ : سُبحانَكَ اللَّهمَّ وبحمدِكَ ، أشهدُ أن لا إلَهَ إلَّا أنتَ أستغفرُكَ وأتوبُ إليكَ ، إلَّا غُفِرَ لَهُ ما كانَ في مجلسِهِ ذلِكَ.', narrator: 'أبو هريرة', source: 'سنن الترمذي' },
  { id: '25', title: 'حرمة المسلم', text: 'كُلُّ المُسْلِمِ علَى المُسْلِمِ حَرامٌ، دَمُهُ، ومالُهُ، وعِرْضُهُ.', narrator: 'أبو هريرة', source: 'صحيح مسلم' }
];

export default function HadithScreen() {
  const [viewMode, setViewMode] = useState<'list' | 'reader'>('list');
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    let nextIndex = currentIndex + 1;
    if (nextIndex >= HADITH_DATA.length) nextIndex = 0;
    setCurrentIndex(nextIndex);
  };

  const handlePrev = () => {
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = HADITH_DATA.length - 1;
    setCurrentIndex(prevIndex);
  };

  // --- 1. واجهة القائمة ---
  if (viewMode === 'list') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
           <TouchableOpacity onPress={() => router.back()}>
             <Ionicons name="arrow-forward" size={30} color="#fff" />
           </TouchableOpacity>
           <Text style={styles.headerTitle}>الأحاديث النبوية</Text>
        </View>

        <FlatList
          data={HADITH_DATA}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <TouchableOpacity 
              style={styles.listItem} 
              onPress={() => { setCurrentIndex(index); setViewMode('reader'); }}
            >
              <MaterialCommunityIcons name="book-open-page-variant" size={30} color="#a855f7" />
              <View style={styles.listTextContainer}>
                <Text style={styles.listTitle}>{item.title}</Text>
                <Text style={styles.listSubTitle}>عن: {item.narrator}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }

  // --- 2. واجهة القراءة (التقليب) ---
  const currentHadith = HADITH_DATA[currentIndex];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
         <TouchableOpacity onPress={() => setViewMode('list')}>
           <Ionicons name="chevron-down" size={35} color="#fff" />
         </TouchableOpacity>
         <Text style={styles.headerTitle}>الحديث {currentIndex + 1} / {HADITH_DATA.length}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.readerScroll}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{currentHadith.title}</Text>
          <View style={styles.divider} />
          <Text style={styles.hadithText}>"{currentHadith.text}"</Text>
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>الراوي: {currentHadith.narrator}</Text>
            <Text style={styles.infoText}>المصدر: {currentHadith.source}</Text>
          </View>
        </View>
      </ScrollView>

      {/* شريط التقليب السفلي */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.navBtn} onPress={handlePrev}>
          <Ionicons name="chevron-back" size={30} color="#fff" />
          <Text style={styles.navText}>السابق</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navBtn} onPress={handleNext}>
          <Text style={styles.navText}>التالي</Text>
          <Ionicons name="chevron-forward" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row-reverse', padding: 20, paddingTop: 50, alignItems: 'center', backgroundColor: '#1e293b', justifyContent: 'space-between', elevation: 5 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  listItem: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#1e293b', padding: 20, marginHorizontal: 15, marginTop: 15, borderRadius: 15, borderWidth: 1, borderColor: '#334155' },
  listTextContainer: { marginRight: 15, flex: 1 },
  listTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'right' },
  listSubTitle: { color: '#94a3b8', fontSize: 14, textAlign: 'right', marginTop: 5 },
  readerScroll: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: '#1e293b', borderRadius: 20, padding: 25, borderWidth: 1, borderColor: '#a855f7', elevation: 5 },
  cardTitle: { color: '#a855f7', fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  divider: { height: 1, backgroundColor: '#334155', width: '100%', marginBottom: 20 },
  hadithText: { color: '#e2e8f0', fontSize: 24, lineHeight: 45, textAlign: 'center', fontWeight: '600' },
  infoBox: { marginTop: 30, backgroundColor: 'rgba(0,0,0,0.2)', padding: 15, borderRadius: 10 },
  infoText: { color: '#cbd5e1', fontSize: 16, textAlign: 'right', marginBottom: 5 },
  bottomBar: { position: 'absolute', bottom: 0, width: '100%', backgroundColor: '#1e293b', flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderTopWidth: 1, borderTopColor: '#334155' },
  navBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#a855f7', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 15 },
  navText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginHorizontal: 5 }
});