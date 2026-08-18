# 📚 أمثلة متكاملة لاستخدام النظام الجديد

## مثال 1: شاشة رئيسية فاخرة

```javascript
import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { PremiumHeader, PremiumCard, PremiumButton } from '@/components';
import { Colors, Spacing, Typography } from '@/theme';
import { useAppStore } from '@/store/appStore';

export default function HomeScreen() {
  const { isDarkMode, user } = useAppStore();

  useEffect(() => {
    // تحميل البيانات الأولية
    useAppStore.getState().loadFromStorage();
  }, []);

  return (
    <View style={[
      styles.container,
      { backgroundColor: isDarkMode ? Colors.dark.background : Colors.light.background }
    ]}>
      {/* الرأس الفاخر */}
      <PremiumHeader
        title="السلام عليكم ورحمة الله"
        subtitle={`أهلاً ${user?.name || 'بك'} في يقين الإيمان`}
        icon="mosque"
        variant="gold"
      />

      {/* المحتوى الرئيسي */}
      <ScrollView style={styles.content}>
        {/* البطاقات الرئيسية */}
        <PremiumCard
          title="📖 القرآن الكريم"
          subtitle="تلاوة كاملة بأصوات عالية الجودة"
          icon="book-open"
          onPress={() => navigation.navigate('Quran')}
          variant="dark"
        />

        <PremiumCard
          title="🕌 مواقيت الصلاة"
          subtitle="أوقات الصلاة الدقيقة لمنطقتك"
          icon="clock"
          onPress={() => navigation.navigate('Prayer')}
          variant="dark"
        />

        <PremiumCard
          title="🤲 الأذكار اليومية"
          subtitle="احمِ نفسك بأذكار الصباح والمساء"
          icon="spa"
          onPress={() => navigation.navigate('Azkar')}
          variant="dark"
        />

        <PremiumCard
          title="📚 الأحاديث الشريفة"
          subtitle="أحاديث منتقاة بعناية من الصحاح"
          icon="scroll"
          onPress={() => navigation.navigate('Hadith')}
          variant="dark"
        />

        {/* الأزرار الرئيسية */}
        <View style={styles.buttonContainer}>
          <PremiumButton
            title="ابدأ الآن"
            onPress={() => handleStart()}
            type="primary"
            size="large"
            icon="play"
            fullWidth
          />
        </View>

        <PremiumButton
          title="المزيد من الميزات"
          onPress={() => navigation.navigate('More')}
          type="secondary"
          size="medium"
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
  },
  buttonContainer: {
    marginVertical: Spacing.lg,
  },
});
```

---

## مثال 2: شاشة الأذكار مع المتجر

```javascript
import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { PremiumHeader, PremiumCard, PremiumButton } from '@/components';
import { Colors, Spacing, Typography } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { formatNumber } from '@/utils/formatters';

interface Azkar {
  id: string;
  title: string;
  text: string;
  count: number;
  benefit: string;
}

export default function AzkarScreen() {
  const { isDarkMode, volume, setVolume } = useAppStore();
  const [azkar, setAzkar] = useState<Azkar[]>([]);
  const [selectedCount, setSelectedCount] = useState<{[key: string]: number}>({});

  useEffect(() => {
    loadAzkar();
  }, []);

  const loadAzkar = async () => {
    // تحميل الأذكار من قاعدة البيانات
    const data: Azkar[] = [
      {
        id: '1',
        title: 'سبحان الله',
        text: 'سبحان الله وبحمده سبحان الله العظيم',
        count: 33,
        benefit: 'من أعظم الأذكار وأحبها إلى الله',
      },
      {
        id: '2',
        title: 'الحمد لله',
        text: 'الحمد لله رب العالمين',
        count: 34,
        benefit: 'أعظم كلام وأفضل ذكر',
      },
    ];
    setAzkar(data);
  };

  const handleZikr = (id: string, count: number) => {
    setSelectedCount({
      ...selectedCount,
      [id]: (selectedCount[id] || 0) + 1,
    });

    // تشغيل الصوت
    if (volume > 0) {
      playZikrSound();
    }
  };

  const playZikrSound = () => {
    // تشغيل صوت التسبيح
  };

  const renderAzkarItem = ({ item }: { item: Azkar }) => {
    const currentCount = selectedCount[item.id] || 0;
    const remaining = item.count - currentCount;

    return (
      <PremiumCard
        style={{ marginVertical: Spacing.md }}
      >
        <View style={styles.azkarItem}>
          <Text style={[
            Typography.titleLarge,
            { color: Colors.primary.gold, marginBottom: Spacing.md }
          ]}>
            {item.title}
          </Text>

          <Text style={[
            Typography.bodyMedium,
            { color: isDarkMode ? Colors.dark.onSurface : Colors.light.onSurface }
          ]}>
            {item.text}
          </Text>

          <Text style={[
            Typography.bodySmall,
            { 
              color: isDarkMode ? Colors.dark.onSurface : Colors.light.onSurface,
              opacity: 0.7,
              marginTop: Spacing.md 
            }
          ]}>
            ✨ {item.benefit}
          </Text>

          <View style={styles.counter}>
            <View style={styles.countDisplay}>
              <Text style={styles.countText}>
                {formatNumber(currentCount)} / {item.count}
              </Text>
              <Text style={styles.remainingText}>
                {remaining} متبقي
              </Text>
            </View>

            <PremiumButton
              title="سبّح"
              onPress={() => handleZikr(item.id, item.count)}
              type="primary"
              size="medium"
              icon="repeat"
            />
          </View>
        </View>
      </PremiumCard>
    );
  };

  return (
    <View style={[
      styles.container,
      { backgroundColor: isDarkMode ? Colors.dark.background : Colors.light.background }
    ]}>
      <PremiumHeader
        title="🤲 الأذكار اليومية"
        subtitle="احرص على أذكار اليوم"
        variant="green"
      />

      {/* التحكم بمستوى الصوت */}
      <View style={styles.volumeControl}>
        <Text style={Typography.bodySmall}>مستوى الصوت:</Text>
        <View style={styles.volumeSlider}>
          {/* Slider Component */}
        </View>
      </View>

      <FlatList
        data={azkar}
        renderItem={renderAzkarItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: Spacing.lg }}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  azkarItem: {
    padding: Spacing.lg,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  countDisplay: {
    alignItems: 'center',
  },
  countText: {
    ...Typography.titleMedium,
    color: Colors.primary.gold,
    fontWeight: '700',
  },
  remainingText: {
    ...Typography.bodySmall,
    color: Colors.secondary.emerald,
  },
  volumeControl: {
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  volumeSlider: {
    flex: 1,
    marginLeft: Spacing.md,
  },
});
```

---

## مثال 3: شاشة مواقيت الصلاة مع الموقع

```javascript
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import { PremiumHeader, PremiumCard, PremiumButton } from '@/components';
import { Colors, Spacing, Typography } from '@/theme';
import { useAppStore } from '@/store/appStore';
import { formatTime, calculateQiblaDirection } from '@/utils/formatters';

interface Prayer {
  name: string;
  time: string;
  icon: string;
  isNext: boolean;
}

export default function PrayerScreen() {
  const { isDarkMode, userLocation, setUserLocation } = useAppStore();
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [qiblaDirection, setQiblaDirection] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserLocation();
  }, []);

  useEffect(() => {
    if (userLocation.latitude && userLocation.longitude) {
      loadPrayerTimes();
      calculateQibla();
    }
  }, [userLocation]);

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }
    } catch (error) {
      console.error('Error getting location:', error);
      setLoading(false);
    }
  };

  const loadPrayerTimes = async () => {
    // تحميل مواقيت الصلاة من API أو قاعدة البيانات
    const times: Prayer[] = [
      { name: 'الفجر', time: '05:30', icon: 'weather-sunset-up', isNext: false },
      { name: 'الشروق', time: '07:00', icon: 'weather-sunrise', isNext: false },
      { name: 'الظهر', time: '12:30', icon: 'weather-sunny', isNext: true },
      { name: 'العصر', time: '15:45', icon: 'weather-sunset', isNext: false },
      { name: 'المغرب', time: '18:15', icon: 'weather-sunset-down', isNext: false },
      { name: 'العشاء', time: '19:45', icon: 'moon-waning-crescent', isNext: false },
    ];
    setPrayers(times);
    setLoading(false);
  };

  const calculateQibla = () => {
    if (userLocation.latitude && userLocation.longitude) {
      const direction = calculateQiblaDirection(
        userLocation.latitude,
        userLocation.longitude
      );
      setQiblaDirection(direction);
    }
  };

  const renderPrayerCard = (prayer: Prayer, index: number) => (
    <PremiumCard
      key={index}
      style={{ marginVertical: Spacing.md }}
      variant={prayer.isNext ? 'gradient' : 'dark'}
    >
      <View style={styles.prayerContent}>
        <View style={styles.prayerInfo}>
          <Text style={[
            Typography.titleMedium,
            { color: Colors.primary.gold }
          ]}>
            {prayer.name}
          </Text>
          <Text style={[
            Typography.bodySmall,
            { color: isDarkMode ? Colors.dark.onSurface : Colors.light.onSurface }
          ]}>
            {prayer.isNext ? '⏱️ الصلاة القادمة' : 'الوقت المتبقي'}
          </Text>
        </View>

        <Text style={[
          Typography.displaySmall,
          { color: Colors.primary.gold }
        ]}>
          {prayer.time}
        </Text>
      </View>
    </PremiumCard>
  );

  return (
    <View style={[
      styles.container,
      { backgroundColor: isDarkMode ? Colors.dark.background : Colors.light.background }
    ]}>
      <PremiumHeader
        title="🕌 مواقيت الصلاة"
        subtitle={userLocation.city || 'تحديد موقعك...'}
        variant="blue"
      />

      <ScrollView style={styles.content}>
        {/* بطاقة القبلة */}
        <PremiumCard
          title="اتجاه القبلة"
          subtitle={`${Math.round(qiblaDirection)}°`}
          icon="compass"
          onPress={() => navigation.navigate('Qibla')}
          variant="premium"
        />

        {/* مواقيت الصلوات */}
        <Text style={[
          Typography.titleLarge,
          styles.sectionTitle
        ]}>
          أوقات الصلوات
        </Text>

        {prayers.map((prayer, index) => renderPrayerCard(prayer, index))}

        {/* زر الإشعارات */}
        <PremiumButton
          title="تفعيل إخطارات الصلاة"
          onPress={() => setupNotifications()}
          type="success"
          size="large"
          icon="bell"
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
  },
  prayerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prayerInfo: {
    flex: 1,
  },
  sectionTitle: {
    marginVertical: Spacing.lg,
    color: Colors.primary.gold,
  },
});
```

---

## مثال 4: استخدام المتجر في مكون

```javascript
import React from 'react';
import { View, Switch, Text } from 'react-native';
import { useAppStore } from '@/store/appStore';
import { Colors, Spacing, Typography } from '@/theme';

export default function SettingsComponent() {
  const { 
    isDarkMode, 
    setIsDarkMode,
    language,
    setLanguage,
    notificationsEnabled,
    setNotificationsEnabled,
  } = useAppStore();

  return (
    <View>
      {/* تبديل الوضع الليلي */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.lg }}>
        <Text style={Typography.bodyLarge}>الوضع الليلي</Text>
        <Switch
          value={isDarkMode}
          onValueChange={setIsDarkMode}
          trackColor={{ false: Colors.primary.lightGold, true: Colors.primary.gold }}
          thumbColor={isDarkMode ? Colors.secondary.emerald : Colors.primary.gold}
        />
      </View>

      {/* تبديل اللغة */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.lg }}>
        <Text style={Typography.bodyLarge}>اللغة</Text>
        <Switch
          value={language === 'ar'}
          onValueChange={(value) => setLanguage(value ? 'ar' : 'en')}
        />
      </View>

      {/* تبديل الإشعارات */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.lg }}>
        <Text style={Typography.bodyLarge}>الإشعارات</Text>
        <Switch
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
        />
      </View>
    </View>
  );
}
```

---

## مثال 5: بطاقة مخصصة مع تدرج

```javascript
import React from 'react';
import LinearGradient from 'expo-linear-gradient';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '@/theme';

export default function CustomGradientCard() {
  return (
    <LinearGradient
      colors={[Colors.primary.darkGold, Colors.primary.gold]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View>
        <Text style={[Typography.headlineLarge, { color: '#000' }]}>
          عرض خاص
        </Text>
        <Text style={[Typography.bodyMedium, { color: 'rgba(0,0,0,0.7)' }]}>
          استمتع بميزات إضافية
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: 16,
    marginVertical: Spacing.lg,
  },
});
```

---

## نصائح للأداء الأفضل

### 1. استخدام Zustand بكفاءة
```javascript
// ✅ جيد - تحديد دقيق للحالة المطلوبة
const isDarkMode = useAppStore((state) => state.isDarkMode);

// ❌ سيء - تحديث المكون حتى لو لم تتغير الحالة المطلوبة
const appState = useAppStore();
```

### 2. تجنب الـ Re-renders غير الضرورية
```javascript
// ✅ جيد - استخدام useMemo
const memoizedCard = useMemo(() => (
  <PremiumCard title="..." />
), []);

// ❌ سيء - إعادة إنشاء المكون في كل مرة
<PremiumCard title="..." />
```

### 3. تحميل البيانات بكفاءة
```javascript
// استخدام useEffect بشكل صحيح
useEffect(() => {
  loadData();
}, [dependencies]);
```

---

**👍 تم! الآن لديك نظام تصميم احترافي وفاخر جاهز للاستخدام!**
