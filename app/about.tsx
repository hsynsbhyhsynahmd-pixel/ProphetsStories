/**
 * شاشة من نحن
 * تعريف التطبيق والفريق والرؤية والرسالة
 */

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
} from 'react-native';
import { PremiumHeader, PremiumCard, PremiumButton } from './components';
import { Colors, Spacing, Typography, BorderRadius } from './theme';
import { useAppStore } from './store/appStore';

interface TeamMember {
  name: string;
  role: string;
  description: string;
  icon: string;
}

interface AppFeature {
  title: string;
  description: string;
  icon: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'فريق التطوير',
    role: 'المطورون',
    description: 'فريق متخصص في تطوير التطبيقات الإسلامية المتقدمة',
    icon: 'code-braces',
  },
  {
    name: 'فريق المحتوى',
    role: 'محرروا المحتوى',
    description: 'متخصصون في اختيار ومراجعة المحتوى الإسلامي الموثوق',
    icon: 'book-open',
  },
  {
    name: 'فريق التصميم',
    role: 'مصممو الواجهات',
    description: 'متخصصون في تصميم تجارب مستخدم احترافية وفاخرة',
    icon: 'palette',
  },
  {
    name: 'فريق الجودة',
    role: 'مختبرو الجودة',
    description: 'التأكد من جودة وسلامة التطبيق بشكل دوري',
    icon: 'check-circle',
  },
];

const APP_FEATURES: AppFeature[] = [
  {
    title: '📖 القرآن الكريم',
    description: 'تلاوة كاملة بأصوات عالية الجودة من أفضل القراء',
    icon: 'book-open',
  },
  {
    title: '🕌 مواقيت الصلاة',
    description: 'مواقيت دقيقة محسوبة من موقعك الجغرافي الفعلي',
    icon: 'clock',
  },
  {
    title: '🤲 الأذكار والأدعية',
    description: 'مكتبة شاملة من الأذكار المأثورة والأدعية الصحيحة',
    icon: 'spa',
  },
  {
    title: '📚 الأحاديث الشريفة',
    description: 'أحاديث موثقة مع شروحات علمية من أهل العلم',
    icon: 'scroll',
  },
  {
    title: '🧭 اتجاه القبلة',
    description: 'تحديد دقيق لاتجاه الكعبة في أي مكان بالعالم',
    icon: 'compass',
  },
  {
    title: '🎙️ الخطب والدروس',
    description: 'خطب دينية مختارة ودروس إسلامية توعوية',
    icon: 'microphone',
  },
];

const STATS = [
  { label: 'مستخدم', value: '100K+', icon: 'users' },
  { label: 'تنزيل', value: '500K+', icon: 'download' },
  { label: 'تقييم', value: '4.8 ⭐', icon: 'star' },
  { label: 'دول', value: '50+', icon: 'globe' },
];

export default function AboutScreen() {
  const { isDarkMode } = useAppStore();
  const [expandedTeamMember, setExpandedTeamMember] = useState<number | null>(null);

  const openLink = (url: string) => {
    Linking.openURL(url).catch(() => {
      console.error('فشل فتح الرابط:', url);
    });
  };

  const shareApp = async () => {
    try {
      if (Platform.OS === 'web') {
        alert('شارك التطبيق عبر رابط التطبيق');
      } else {
        // استخدام Share API
        // await Share.share({
        //   message: 'تحميل تطبيق يقين الإيمان - أفضل تطبيق إسلامي',
        //   url: 'https://play.google.com/store/apps/details?id=com.yaqeen.iman',
        // });
      }
    } catch (error) {
      console.error('خطأ في المشاركة:', error);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDarkMode ? Colors.dark.background : Colors.light.background,
        },
      ]}
    >
      {/* الرأس */}
      <PremiumHeader title="من نحن" subtitle="تعرّف على تطبيق يقين الإيمان" variant="gold" />

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* حول التطبيق */}
        <View style={styles.section}>
          <Text style={[Typography.headlineMedium, styles.sectionTitle]}>
            🌟 عن التطبيق
          </Text>

          <PremiumCard
            style={{ marginVertical: Spacing.md }}
            variant="dark"
          >
            <Text style={[Typography.bodyMedium, styles.cardText]}>
              {'\n'}
              <Text style={{ fontWeight: 'bold', color: Colors.primary.gold }}>
                يقين الإيمان
              </Text>
              {' '}هو تطبيق إسلامي متكامل يجمع بين أفضل ميزات التطبيقات الإسلامية العملاقة.
              يوفر لك:
              {'\n\n'}
              ✨ تلاوة القرآن الكريم بأصوات عالية الجودة{'\n'}
              ✨ مواقيت الصلاة الدقيقة{'\n'}
              ✨ مكتبة شاملة من الأذكار والأدعية{'\n'}
              ✨ أحاديث موثقة مع شروحات علمية{'\n'}
              ✨ خطب دينية وأدعية مستجابة{'\n'}
              {'\n'}
              كل هذا بدون تطفل على خصوصيتك وملفاتك!
            </Text>
          </PremiumCard>
        </View>

        {/* الإحصائيات */}
        <View style={styles.section}>
          <Text style={[Typography.headlineMedium, styles.sectionTitle]}>
            📊 إحصائيات
          </Text>

          <View style={styles.statsContainer}>
            {STATS.map((stat, index) => (
              <View key={index} style={styles.statItem}>
                <Text style={[Typography.displaySmall, styles.statValue]}>
                  {stat.value}
                </Text>
                <Text style={[Typography.bodySmall, styles.statLabel]}>
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* الميزات الرئيسية */}
        <View style={styles.section}>
          <Text style={[Typography.headlineMedium, styles.sectionTitle]}>
            ✨ الميزات الرئيسية
          </Text>

          {APP_FEATURES.map((feature, index) => (
            <PremiumCard
              key={index}
              title={feature.title}
              subtitle={feature.description}
              style={{ marginVertical: Spacing.sm }}
              variant="dark"
            />
          ))}
        </View>

        {/* الفريق */}
        <View style={styles.section}>
          <Text style={[Typography.headlineMedium, styles.sectionTitle]}>
            👥 فريقنا
          </Text>

          {TEAM_MEMBERS.map((member, index) => (
            <TouchableOpacity
              key={index}
              onPress={() =>
                setExpandedTeamMember(
                  expandedTeamMember === index ? null : index
                )
              }
            >
              <PremiumCard
                title={member.name}
                subtitle={member.role}
                icon={member.icon}
                style={{ marginVertical: Spacing.sm }}
                variant="dark"
              >
                {expandedTeamMember === index && (
                  <View style={styles.expandedContent}>
                    <Text style={[Typography.bodySmall, styles.expandedText]}>
                      {member.description}
                    </Text>
                  </View>
                )}
              </PremiumCard>
            </TouchableOpacity>
          ))}
        </View>

        {/* الرؤية والرسالة */}
        <View style={styles.section}>
          <Text style={[Typography.headlineMedium, styles.sectionTitle]}>
            🎯 رؤيتنا ورسالتنا
          </Text>

          <PremiumCard
            title="🎯 الرؤية"
            subtitle="نشر المعرفة الإسلامية الصحيحة لكل مسلم"
            variant="dark"
            style={{ marginVertical: Spacing.md }}
          />

          <PremiumCard
            title="📌 الرسالة"
            subtitle="توفير تطبيق إسلامي موثوق وآمن يجمع أفضل الموارد الإسلامية"
            variant="dark"
            style={{ marginVertical: Spacing.md }}
          />

          <PremiumCard
            title="💎 القيم"
            subtitle="الأمانة • التطوير المستمر • احترام خصوصيتك • المحتوى الموثوق"
            variant="dark"
          />
        </View>

        {/* المعلومات التقنية */}
        <View style={styles.section}>
          <Text style={[Typography.headlineMedium, styles.sectionTitle]}>
            ⚙️ المعلومات التقنية
          </Text>

          <View style={styles.infoGrid}>
            <InfoCard label="الإصدار" value="1.0.0" />
            <InfoCard label="النظام" value="iOS + Android" />
            <InfoCard label="الحجم" value="~80 MB" />
            <InfoCard label="الدعم" value="العربية 🇸🇦" />
          </View>
        </View>

        {/* الأزرار الرئيسية */}
        <View style={styles.section}>
          <PremiumButton
            title="شارك التطبيق"
            onPress={shareApp}
            type="primary"
            size="large"
            icon="share"
            fullWidth
          />

          <PremiumButton
            title="اكتب تقييم"
            onPress={() =>
              openLink('https://play.google.com/store/apps/details?id=com.yaqeen.iman')
            }
            type="success"
            size="large"
            icon="star"
            fullWidth
            style={{ marginTop: Spacing.md }}
          />

          <PremiumButton
            title="تواصل معنا"
            onPress={() => openLink('mailto:support@yaqeen.app')}
            type="secondary"
            size="large"
            icon="email"
            fullWidth
            style={{ marginTop: Spacing.md }}
          />
        </View>

        {/* القوانين والسياسات */}
        <View style={styles.section}>
          <Text style={[Typography.bodySmall, styles.legalText]}>
            <TouchableOpacity
              onPress={() =>
                openLink('https://yaqeen.app/privacy')
              }
            >
              <Text style={styles.link}>سياسة الخصوصية</Text>
            </TouchableOpacity>
            {' • '}
            <TouchableOpacity
              onPress={() =>
                openLink('https://yaqeen.app/terms')
              }
            >
              <Text style={styles.link}>شروط الاستخدام</Text>
            </TouchableOpacity>
            {' • '}
            <TouchableOpacity
              onPress={() =>
                openLink('https://yaqeen.app/contact')
              }
            >
              <Text style={styles.link}>اتصل بنا</Text>
            </TouchableOpacity>
          </Text>
        </View>

        {/* الشكر والدعاء */}
        <View style={[styles.section, { marginBottom: Spacing.xxl }]}>
          <Text style={[Typography.bodyMedium, styles.thankYouText]}>
            شكراً لاستخدامك تطبيق يقين الإيمان
            {'\n\n'}
            <Text style={styles.duaaText}>
              "اللهم اجعل هذا العمل خالصاً لوجهك الكريم"
            </Text>
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

/**
 * مكون بطاقة المعلومات
 */
const InfoCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.infoCard}>
    <Text style={[Typography.bodySmall, styles.infoLabel]}>{label}</Text>
    <Text style={[Typography.bodyMedium, styles.infoValue]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    padding: Spacing.lg,
  },
  section: {
    marginVertical: Spacing.lg,
  },
  sectionTitle: {
    color: Colors.primary.gold,
    marginBottom: Spacing.md,
    fontWeight: '700',
  },
  cardText: {
    color: Colors.dark.onSurface,
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '48%',
    backgroundColor: Colors.dark.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginVertical: Spacing.sm,
    ...Colors.shadow.medium,
  },
  statValue: {
    color: Colors.primary.gold,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  statLabel: {
    color: Colors.dark.onSurface,
    opacity: 0.8,
  },
  expandedContent: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  expandedText: {
    color: Colors.dark.onSurface,
    opacity: 0.8,
    lineHeight: 20,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  infoCard: {
    width: '48%',
    backgroundColor: Colors.dark.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginVertical: Spacing.sm,
    ...Colors.shadow.subtle,
  },
  infoLabel: {
    color: Colors.dark.onSurface,
    opacity: 0.7,
    marginBottom: Spacing.xs,
  },
  infoValue: {
    color: Colors.primary.gold,
    fontWeight: '600',
  },
  legalText: {
    textAlign: 'center',
    color: Colors.dark.onSurface,
    opacity: 0.7,
  },
  link: {
    color: Colors.primary.gold,
    textDecorationLine: 'underline',
  },
  thankYouText: {
    textAlign: 'center',
    color: Colors.dark.onSurface,
    lineHeight: 26,
  },
  duaaText: {
    color: Colors.primary.gold,
    fontWeight: '600',
    fontStyle: 'italic',
  },
});
