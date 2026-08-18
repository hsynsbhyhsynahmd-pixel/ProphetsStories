# 📚 دليل التكامل - نظام اللغات والدليل التفاعلي

## 🎯 مقدمة
هذا الدليل يشرح كيفية دمج نظام اللغات المتعددة والدليل التفاعلي في التطبيق.

---

## 1️⃣ نظام اللغات المتعددة

### 📁 هيكل الملفات
```
app/
├── i18n/
│   ├── index.ts (قاموس الترجمات)
│   └── useLanguage.ts (Hook لإدارة اللغات)
├── onboarding/
│   ├── OnboardingGuide.tsx (الدليل التفاعلي)
│   └── LanguageSelector.tsx (اختيار اللغة)
```

### 🔧 الاستخدام الأساسي

#### في أي مكون React:

```typescript
import { useLanguage } from '../i18n/useLanguage';

export default function MyComponent() {
  const { t, language, changeLanguage, isRTL } = useLanguage();

  return (
    <View>
      {/* استخدام الترجمات */}
      <Text>{t('welcome')}</Text>
      
      {/* اللغة الحالية */}
      <Text>اللغة الحالية: {language}</Text>
      
      {/* تغيير اللغة */}
      <TouchableOpacity onPress={() => changeLanguage('en')}>
        <Text>{t('select_language')}</Text>
      </TouchableOpacity>
      
      {/* التحقق من اتجاه النص */}
      <Text style={{ textAlign: isRTL ? 'right' : 'left' }}>
        {t('welcome')}
      </Text>
    </View>
  );
}
```

### 📖 الترجمات المتاحة

```typescript
// في app/i18n/index.ts
export const translations: Record<SupportedLanguage, Record<string, string>> = {
  ar: { /* العربية */ },
  en: { /* الإنجليزية */ },
  fr: { /* الفرنسية */ },
  ur: { /* الأردو */ },
  id: { /* الإندونيسية */ }
};

// مثال على الاستخدام
const welcome = t('welcome'); // أهلاً وسهلاً
const prayerTimes = t('prayer_times'); // مواقيت الصلاة
const adhkar = t('adhkar'); // الأذكار
```

### ➕ إضافة ترجمات جديدة

```typescript
// في app/i18n/index.ts
export const translations = {
  ar: {
    'welcome': 'أهلاً وسهلاً',
    'prayer_times': 'مواقيت الصلاة',
    // أضف هنا ترجمتك الجديدة
    'my_new_key': 'قيمتي الجديدة',
  },
  en: {
    'my_new_key': 'My new value',
  },
  // الخ...
};
```

---

## 2️⃣ الدليل التفاعلي

### 🎬 كيفية عرض الدليل لأول مرة

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import OnboardingGuide from './onboarding/OnboardingGuide';

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const completed = await AsyncStorage.getItem('onboarding_completed');
      if (completed === 'true') {
        setShowOnboarding(false);
      }
    } catch (e) {
      console.error('خطأ في التحقق من الدليل:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return null;
  }

  if (showOnboarding) {
    return (
      <OnboardingGuide 
        onFinish={() => {
          setShowOnboarding(false);
          // التوجه للشاشة الرئيسية
        }} 
      />
    );
  }

  return <YourMainApp />;
}
```

### 🎨 تخصيص الدليل

```typescript
// يمكن تعديل الألوان والخطوات في OnboardingGuide.tsx
const steps: OnboardingStep[] = [
  {
    icon: '👋',
    title: t('guide_welcome'),
    titleKey: 'guide_welcome',
    descriptionKey: 'guide_welcome_desc',
    color: '#11998e', // اللون الأساسي
  },
  // أضف خطوات أخرى حسب احتياجك
];
```

---

## 3️⃣ اختيار اللغة

### 🌐 عرض منتقي اللغة

```typescript
import LanguageSelector from './onboarding/LanguageSelector';
import { SupportedLanguage } from './i18n/index';

export default function LanguageSelectionScreen() {
  const handleLanguageSelect = (language: SupportedLanguage) => {
    // تخزين اللغة وإعادة التوجيه
    console.log('اللغة المختارة:', language);
  };

  return (
    <LanguageSelector onLanguageSelect={handleLanguageSelect} />
  );
}
```

---

## 4️⃣ اللغات المدعومة

### 📋 قائمة اللغات

| الكود | الاسم | الاسم الأصلي | الاتجاه | العلم |
|------|-------|-------------|--------|-------|
| ar | العربية | العربية | RTL | 🇸🇦 |
| en | الإنجليزية | English | LTR | 🇬🇧 |
| fr | الفرنسية | Français | LTR | 🇫🇷 |
| ur | الأردو | اردو | RTL | 🇵🇰 |
| id | الإندونيسية | Bahasa Indonesia | LTR | 🇮🇩 |

---

## 5️⃣ مثال تطبيق شامل

### تحديث app/index.tsx

```typescript
import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from './i18n/useLanguage';
import OnboardingGuide from './onboarding/OnboardingGuide';
import LanguageSelector from './onboarding/LanguageSelector';

export default function HomeScreen() {
  const { t, language, changeLanguage, isRTL } = useLanguage();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // التحقق من الدليل
      const onboardingCompleted = await AsyncStorage.getItem('onboarding_completed');
      const userLanguage = await AsyncStorage.getItem('app_language');

      if (!userLanguage) {
        // لم يختر لغة بعد
        setShowOnboarding(true);
      } else if (onboardingCompleted !== 'true') {
        // لم يكمل الدليل بعد
        setShowOnboarding(true);
      }
    } catch (e) {
      console.error('خطأ في التهيئة:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return null; // شاشة تحميل
  }

  if (showOnboarding) {
    return (
      <OnboardingGuide 
        onFinish={() => {
          setShowOnboarding(false);
        }} 
      />
    );
  }

  return (
    <View>
      {/* الشاشة الرئيسية */}
      <Text>{t('welcome')}</Text>
      
      {/* زر تغيير اللغة */}
      <TouchableOpacity 
        onPress={() => changeLanguage(language === 'ar' ? 'en' : 'ar')}
      >
        <Text>{t('select_language')}</Text>
      </TouchableOpacity>
    </View>
  );
}
```

---

## 6️⃣ نصائح مهمة

### ✅ أفضل الممارسات

1. **استخدم Hook useLanguage في جميع المكونات**
   ```typescript
   // ✅ صحيح
   const { t } = useLanguage();
   
   // ❌ خطأ
   import translations from './translations';
   ```

2. **حفظ تفضيلات المستخدم**
   ```typescript
   // تلقائياً في useLanguage Hook
   await AsyncStorage.setItem('app_language', newLanguage);
   ```

3. **اختبر اتجاه النص**
   ```typescript
   const { isRTL } = useLanguage();
   <Text style={{ textAlign: isRTL ? 'right' : 'left' }}>
     {t('text')}
   </Text>
   ```

### ⚠️ أخطاء شائعة يجب تجنبها

```typescript
// ❌ خطأ: استخدام مفتاح غير موجود
t('non_existent_key'); // سيعيد المفتاح نفسه

// ✅ صحيح: التحقق من المفتاح أولاً
const key = 'my_key';
if (translations[language][key]) {
  // استخدم المفتاح
}

// ❌ خطأ: عدم حفظ اختيار اللغة
// الذي يؤدي لفقدان التفضيل

// ✅ صحيح: استخدام changeLanguage من Hook
const { changeLanguage } = useLanguage();
changeLanguage('en'); // يحفظ تلقائياً
```

---

## 7️⃣ استكشاف الأخطاء

### 🐛 المشاكل الشائعة والحلول

| المشكلة | السبب | الحل |
|--------|------|------|
| الترجمات غير تظهر | مفتاح غير موجود | تحقق من اسم المفتاح في index.ts |
| النص لا يتجاه بشكل صحيح | عدم تطبيق RTL | استخدم isRTL من Hook |
| الدليل يظهر في كل مرة | لم يتم حفظ الحالة | تحقق من AsyncStorage |
| اللغة لا تتغير | عدم حفظ الخيار | استخدم changeLanguage() |

---

## 📞 الدعم والمساعدة

للحصول على مزيد من المعلومات:
- 📖 اقرأ README.md
- 🔍 تفحص ملفات الأمثلة
- 💬 اطلب المساعدة من الفريق

---

**تم إعداد هذا الدليل لتسهيل عملية التكامل والاستخدام!** ✨
