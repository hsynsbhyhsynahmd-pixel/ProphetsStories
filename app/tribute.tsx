import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

export default function TributePage() {
  const router = useRouter();
  const [expandedDua, setExpandedDua] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* الرأس */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← رجوع</Text>
          </TouchableOpacity>
          <Text style={styles.title}>🕊️ صدقة جارية</Text>
        </View>

        {/* البطاقة الرئيسية */}
        <View style={styles.mainCard}>
          <Text style={styles.mainText}>
            هذا التطبيق صدقة جارية
          </Text>
          <Text style={styles.subtitle}>
            تُهدى روح المرحوم
          </Text>
          <Text style={styles.name}>
            أحمد صبحي حسين
          </Text>
          <Text style={styles.tahqiq}>
            رحمه الله رحمة واسعة
          </Text>
        </View>

        {/* الكلمات الجميلة */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💝 كلمات جميلة</Text>
          
          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>
              "العلم الذي ينفع الناس هو صدقة جارية لصاحبه حتى بعد وفاته"
            </Text>
            <Text style={styles.quoteAuthor}>
              - رسول الله صلى الله عليه وسلم
            </Text>
          </View>

          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>
              كل من استفاد من هذا التطبيق وعاد إلى الله بتوبة، أو تعلم من كتاب الله، أو ذكر الله في أوقات غفلته... فهو يدعو الله لروحك بكل تلك الأفعال.
            </Text>
          </View>

          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>
              "من تعلم علماً أو علّم علماً أو أشار على عالم بخير، فهو شريك في أجره ما دام العلم يُعمل به"
            </Text>
            <Text style={styles.quoteAuthor}>
              - الإمام الشافعي رحمه الله
            </Text>
          </View>
        </View>

        {/* الدعاء */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.duaHeader}
            onPress={() => setExpandedDua(!expandedDua)}
          >
            <Text style={styles.sectionTitle}>
              🤲 دعاء {expandedDua ? '▼' : '◀'}
            </Text>
          </TouchableOpacity>

          {expandedDua && (
            <View style={styles.duaCard}>
              <Text style={styles.duaText}>
اللهم إن هذا العمل صدقة جارية تُهدى روح الفقيد المرحوم أحمد صبحي حسين.
              </Text>

              <Text style={styles.duaText}>
اللهم ارحمه بعظيم رحمتك، واجزِه بأحسن جزاء، واغفر له وأكرم نزله، ووسّع قبره، وأفسح له في قبره مد بصره، وأنِر له قبره بالإيمان.
              </Text>

              <Text style={styles.duaText}>
اللهم اسقِه من حوض نبيك صلى الله عليه وسلم شربة هنيئة مريئة لا يظمأ بعدها أبداً.
              </Text>

              <Text style={styles.duaText}>
اللهم أدخله الجنة من أي باب شئت، وأسكنه في أعلى عليين.
              </Text>

              <Text style={styles.duaText}>
اللهم اجعل عمله نوراً يسير معه في ظلمات القبر، وحجاباً يقيه من عذاب الآخرة.
              </Text>

              <Text style={styles.duaText}>
اللهم اجمعه مع الأنبياء والصديقين والشهداء والصالحين وحسُن أولئك رفيقا.
              </Text>

              <Text style={styles.duaText}>
اللهم آنس وحشته، وآنسه في قبره، واجعل قبره روضة من رياض الجنة.
              </Text>

              <Text style={styles.duaAmen}>
                آمين آمين آمين يا رب العالمين
              </Text>
            </View>
          )}
        </View>

        {/* فضل الدعاء للمتوفى */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✨ فضل الدعاء والصدقة للمتوفى</Text>
          
          <View style={styles.benefitCard}>
            <Text style={styles.benefitTitle}>📖 قال رسول الله صلى الله عليه وسلم:</Text>
            <Text style={styles.benefitText}>
              "إذا مات الإنسان انقطع عمله إلا من ثلاث: صدقة جارية، أو علم ينتفع به، أو ولد صالح يدعو له"
            </Text>
            <Text style={styles.reference}>صحيح مسلم</Text>
          </View>

          <View style={styles.benefitCard}>
            <Text style={styles.benefitTitle}>🌟 ما يرفع درجات الموتى:</Text>
            <View style={styles.benefitList}>
              <Text style={styles.benefitListItem}>✓ الدعاء له بظهر الغيب</Text>
              <Text style={styles.benefitListItem}>✓ الصدقة الجارية له</Text>
              <Text style={styles.benefitListItem}>✓ العلم الذي ينفع الناس</Text>
              <Text style={styles.benefitListItem}>✓ دعاء الولد الصالح</Text>
              <Text style={styles.benefitListItem}>✓ قراءة القرآن له</Text>
            </View>
          </View>
        </View>

        {/* الرسالة الختامية */}
        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>💌 رسالة</Text>
          <Text style={styles.footerText}>
            كل من استخدم هذا التطبيق للاقتراب من الله، أو لقراءة القرآن الكريم، أو للتذكر بأحكام دينه، فقد أسهم في جعل هذا عملاً صالحاً موصولاً لروح المرحوم.
          </Text>
          <Text style={styles.footerText}>
            فجزاكم الله خيراً، وأحسن الله إليكم، وأدام عليكم بركة العلم والعمل.
          </Text>
        </View>

        {/* الختام */}
        <View style={styles.endCard}>
          <Text style={styles.endText}>
            🤲 اللهم اغفر لأحمد صبحي حسين وارحمه وأكرم نزله 🤲
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1419',
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#35404D',
  },
  backButton: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    color: '#D4AF37',
    fontSize: 24,
    fontWeight: 'bold',
  },
  mainCard: {
    margin: 16,
    padding: 24,
    backgroundColor: '#1A1F28',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#D4AF37',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  mainText: {
    fontSize: 20,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFF8F3',
    marginBottom: 12,
  },
  name: {
    fontSize: 28,
    color: '#27AE60',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tahqiq: {
    fontSize: 16,
    color: '#1A8B5C',
    fontStyle: 'italic',
  },
  section: {
    marginHorizontal: 16,
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 12,
  },
  quoteCard: {
    backgroundColor: '#1A1F28',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#27AE60',
  },
  quoteText: {
    fontSize: 15,
    color: '#FFF8F3',
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  quoteAuthor: {
    fontSize: 13,
    color: '#27AE60',
    fontWeight: '600',
    textAlign: 'right',
  },
  duaHeader: {
    paddingVertical: 12,
  },
  duaCard: {
    backgroundColor: '#1A1F28',
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: '#1A8B5C',
  },
  duaText: {
    fontSize: 15,
    color: '#FFF8F3',
    lineHeight: 26,
    marginBottom: 16,
    textAlign: 'right',
  },
  duaAmen: {
    fontSize: 16,
    color: '#D4AF37',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#35404D',
  },
  benefitCard: {
    backgroundColor: '#1A1F28',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderTopWidth: 3,
    borderTopColor: '#D4AF37',
  },
  benefitTitle: {
    fontSize: 15,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  benefitText: {
    fontSize: 14,
    color: '#FFF8F3',
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  reference: {
    fontSize: 12,
    color: '#27AE60',
    marginTop: 8,
  },
  benefitList: {
    marginTop: 8,
  },
  benefitListItem: {
    fontSize: 14,
    color: '#FFF8F3',
    marginBottom: 8,
    lineHeight: 20,
  },
  footerCard: {
    margin: 16,
    padding: 20,
    backgroundColor: '#1A1F28',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1A8B5C',
  },
  footerTitle: {
    fontSize: 18,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 12,
  },
  footerText: {
    fontSize: 14,
    color: '#FFF8F3',
    lineHeight: 22,
    marginBottom: 12,
    textAlign: 'right',
  },
  endCard: {
    margin: 16,
    padding: 20,
    backgroundColor: '#1A8B5C',
    borderRadius: 12,
    alignItems: 'center',
  },
  endText: {
    fontSize: 16,
    color: '#FFF8F3',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 24,
  },
});
