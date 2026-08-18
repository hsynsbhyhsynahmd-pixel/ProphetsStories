# ⚡ البدء السريع - نظام اللغات

## 🚀 خطوات البدء في دقيقة واحدة

### 1️⃣ استيراد الـ Hook

```typescript
import { useLanguage } from '../i18n/useLanguage';
```

### 2️⃣ استخدام الترجمات

```typescript
export default function MyComponent() {
  const { t } = useLanguage();
  
  return <Text>{t('welcome')}</Text>;
}
```

### 3️⃣ تغيير اللغة

```typescript
const { changeLanguage } = useLanguage();

// تغيير إلى الإنجليزية
changeLanguage('en');

// تغيير إلى العربية
changeLanguage('ar');
```

---

## 📚 الترجمات المتاحة الآن

### 🎯 الترجمات الأساسية:

```typescript
t('welcome')           // أهلاً وسهلاً
t('welcome_subtitle')  // تطبيق إسلامي شامل
t('quran')            // القرآن الكريم
t('prayer_times')     // مواقيت الصلاة
t('adhkar')           // الأذكار
t('tutorials')        // الدروس
t('settings')         // الإعدادات
t('about')            // عن التطبيق
```

### 📖 ترجمات الدليل التفاعلي:

```typescript
t('guide_welcome')      // مرحباً بك في يقين الإيمان
t('guide_step1')        // شرح القرآن
t('guide_step2')        // شرح المشغل
t('guide_step3')        // شرح مواقيت الصلاة
t('guide_step4')        // شرح الأذكار
t('guide_step5')        // شرح القصص
t('guide_done')         // تم! استمتع بالتطبيق
t('next')              // التالي
t('skip')              // تخطي
t('finish')            // إنهاء
```

---

## 🎨 اختبار اللغات

### اختبار سريع:

```typescript
import { useLanguage } from './i18n/useLanguage';

export default function LanguageTest() {
  const { t, language, changeLanguage } = useLanguage();

  return (
    <View>
      <Text>اللغة الحالية: {language}</Text>
      <Text>{t('welcome')}</Text>
      
      <TouchableOpacity onPress={() => changeLanguage('en')}>
        <Text>English</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => changeLanguage('ar')}>
        <Text>العربية</Text>
      </TouchableOpacity>
    </View>
  );
}
```

---

## 🔧 إضافة ترجمة جديدة

### 1️⃣ أضف المفتاح والقيمة في جميع اللغات:

```typescript
// في app/i18n/index.ts

export const translations = {
  ar: {
    'my_new_key': 'قيمتي الجديدة',
  },
  en: {
    'my_new_key': 'My new value',
  },
  fr: {
    'my_new_key': 'Ma nouvelle valeur',
  },
  ur: {
    'my_new_key': 'میری نئی قیمت',
  },
  id: {
    'my_new_key': 'Nilai baru saya',
  },
};
```

### 2️⃣ استخدمها في المكونات:

```typescript
<Text>{t('my_new_key')}</Text>
```

---

## 💡 نصائح مهمة

### ✅ استخدم Hook في كل مكون يحتاج ترجمات
```typescript
const { t } = useLanguage();
```

### ✅ تحقق من اتجاه النص
```typescript
const { isRTL } = useLanguage();
<Text style={{ textAlign: isRTL ? 'right' : 'left' }}>
  {t('text')}
</Text>
```

### ✅ احفظ تفضيل اللغة
```typescript
const { changeLanguage } = useLanguage();
// يتم الحفظ تلقائياً في AsyncStorage
```

---

## 🌐 اللغات المدعومة

| الكود | الاسم | العلم |
|------|------|-------|
| ar | العربية | 🇸🇦 |
| en | English | 🇬🇧 |
| fr | Français | 🇫🇷 |
| ur | اردو | 🇵🇰 |
| id | Bahasa Indonesia | 🇮🇩 |

---

## 📱 الدليل التفاعلي

### عرض الدليل:

```typescript
import OnboardingGuide from './onboarding/OnboardingGuide';

<OnboardingGuide onFinish={() => {
  // يتم عند انتهاء الدليل
}} />
```

### اختيار اللغة:

```typescript
import LanguageSelector from './onboarding/LanguageSelector';

<LanguageSelector onLanguageSelect={(lang) => {
  // يتم اختيار اللغة
}} />
```

---

## ❌ أخطاء شائعة تجنبها

```typescript
// ❌ خطأ: استخدام مفتاح غير موجود
t('nonexistent_key') // سيعيد اسم المفتاح

// ✅ صحيح: التحقق من المفتاح
const key = 'welcome';
{t(key)}

// ❌ خطأ: عدم استخدام Hook
import translations from './translations';
const text = translations.ar.welcome;

// ✅ صحيح: استخدام Hook
const { t } = useLanguage();
const text = t('welcome');
```

---

## 🎯 حالات الاستخدام الشائعة

### 1️⃣ عنوان شاشة:

```typescript
<Text style={styles.title}>
  {t('quran')}
</Text>
```

### 2️⃣ زر:

```typescript
<TouchableOpacity>
  <Text>{t('next')}</Text>
</TouchableOpacity>
```

### 3️⃣ شرط اللغة:

```typescript
const { language } = useLanguage();
if (language === 'ar') {
  // فعل خاص بالعربية
}
```

### 4️⃣ اتجاه النص:

```typescript
const { isRTL } = useLanguage();
<View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
  {/* محتوى */}
</View>
```

---

## 🔍 استكشاف الأخطاء

### المشكلة: الترجمات لا تظهر
```
✅ الحل: تحقق من اسم المفتاح في index.ts
✅ الحل: استخدم console.log(t('key')) للتصحيح
```

### المشكلة: النص لا يتجاه بشكل صحيح
```
✅ الحل: استخدم isRTL من Hook
✅ الحل: تحقق من flexDirection
```

### المشكلة: اللغة لا تتغير
```
✅ الحل: استخدم changeLanguage() من Hook
✅ الحل: تحقق من AsyncStorage
```

---

## 📞 الدعم

للمساعدة:
- 📖 اقرأ INTEGRATION_GUIDE_AR.md
- 🔍 اطلع على COMPREHENSIVE_AUDIT_REPORT_AR.md
- 💬 اسأل على الفريق

---

**كل شيء جاهز! ابدأ الآن! 🚀**
