# تطبيق يقين الإيمان - دليل كامل

## 📱 نظرة عامة

**يقين الإيمان** هو تطبيق إسلامي متكامل يجمع بين أفضل ميزات تطبيقات الإسلام الكبرى. يوفر التطبيق تلاوة القرآن الكريم، مواقيت الصلاة، الأذكار والأدعية، والأحاديث الشريفة، وغيرها الكثير.

---

## 🎯 المعلومات الأساسية للبناء والرفع

### معرّفات الحزمة (Package Identifiers)

```
اسم التطبيق:     يقين الإيمان
الإنجليزي:      Yaqeen Al-Iman

🔹 Android Package:   com.yaqeen.iman
🔹 iOS Bundle ID:     com.yaqeen.iman
🔹 Expo Slug:         yaqeen-iman
🔹 App Scheme:        yaqeen

📦 الإصدار الحالي:    1.0.0
```

### معرفات الخدمات

```
🔐 معرف EAS:           deec75ae-b647-46ce-853d-0ba3b3b720c9
🔐 مشروع Firebase:      hussein-academy
🔐 Google Play:        قيد التطوير
🔐 App Store:          قيد التطوير
```

---

## ✨ الميزات الرئيسية

### 📖 القرآن والتلاوة
- تلاوة كاملة للقرآن الكريم
- قراء متعددين (ذكر وإناث)
- جودة صوت عالية
- إمكانية تحميل السور
- متابعة آية تلقائية

### 🕌 الصلاة والعبادة
- مواقيت الصلاة الدقيقة (حسب الموقع الجغرافي)
- تنبيهات قبل كل صلاة
- عرض القبلة واتجاهها
- أذكار الصلاة الصحيحة

### 📿 الأذكار والأدعية
- أذكار الصباح والمساء
- أذكار ما بعد الصلاة
- دعاء الاستيقاظ والنوم
- حصن المسلم الكامل
- أدعية مأثورة من السنة

### 📚 الأحاديث والسنة
- مكتبة شاملة من الأحاديث
- شروحات معتمدة
- تصنيف حسب الموضوع
- درجة صحة الحديث

### ✍️ الدروس والتعليم
- شروحات إسلامية
- قصص الأنبياء
- الدروس العملية
- النصائح الدينية

### 🎤 الخطب والرقية
- خطب جمعة مختارة
- الرقية الشرعية
- تسجيلات صوتية عالية الجودة

### 🎮 الألعاب التعليمية
- اختبارات من القرآن
- مسابقات دينية
- ألعاب تعليمية
- نقاط وإنجازات

---

## 🛠️ التثبيت والتشغيل المحلي

### المتطلبات
- Node.js (الإصدار 16 أو أحدث)
- npm أو yarn
- Expo CLI
- أندرويد SDK (للاختبار على أندرويد)
- Xcode (للاختبار على iOS، على Mac فقط)

### خطوات التثبيت

```bash
# 1. استنساخ المشروع أو الدخول للمجلد
cd e:\Apps\ProphetsStories

# 2. تثبيت المكتبات
npm install

# 3. تثبيت CLI
npm install -g eas-cli expo-cli

# 4. تسجيل الدخول إلى Expo
eas login
```

### تشغيل التطبيق

```bash
# لبدء الخادم المحلي
npm start

# لتشغيل على Android (يتطلب Android SDK)
npm run android

# لتشغيل على iOS (يتطلب Xcode)
npm run ios

# لتشغيل على الويب
npm run web
```

---

## 🏗️ البناء للإنتاج

### بناء Android

#### 1. بناء APK (للاختبار)
```bash
eas build --platform android --profile preview
```

#### 2. بناء App Bundle (لـ Google Play)
```bash
eas build --platform android --profile production
```

### بناء iOS

```bash
eas build --platform ios
```

### بناء الويب (Firebase)

```bash
# إنشاء نسخة الويب
npx expo export --platform web

# الرفع إلى Firebase Hosting
firebase deploy --only hosting
```

---

## 📤 نشر التطبيق

### على Google Play Store

1. **إنشاء حساب Google Play Developer**
   - الذهاب إلى https://play.google.com/console
   - دفع رسم التسجيل (25 دولار)
   - ملء معلومات الحساب

2. **إعداد التطبيق**
   - اسم: يقين الإيمان
   - وصف مفصل
   - لقطات شاشة (5-8 صور)
   - أيقونة (512×512)

3. **رفع الملف**
   - رفع App Bundle (.aab)
   - تعبئة المعلومات
   - إرسال للمراجعة

### على App Store

1. **إنشاء حساب Apple Developer**
   - التسجيل في برنامج Apple Developer
   - دفع الرسم السنوي (99 دولار)

2. **إعداد على App Store Connect**
   - إنشاء تطبيق جديد
   - Bundle ID: com.yaqeen.iman
   - ملء المعلومات المطلوبة

3. **رفع النسخة**
   - بناء عبر EAS
   - اختبار على TestFlight
   - رفع للمراجعة

---

## 📁 هيكل المشروع

```
ProphetsStories/
├── app/
│   ├── index.tsx              # الشاشة الرئيسية
│   ├── quran.tsx              # تطبيق القرآن
│   ├── prayer.tsx             # مواقيت الصلاة
│   ├── adhkar.tsx             # الأذكار
│   ├── hadith.tsx             # الأحاديث
│   ├── khutbah.tsx            # الخطب
│   ├── ruqyah.tsx             # الرقية
│   ├── stories.tsx            # قصص الأنبياء
│   ├── quiz.tsx               # المسابقات
│   ├── advice.tsx             # النصائح
│   ├── archive.tsx            # الأرشيف
│   ├── audio_stories.tsx      # القصص الصوتية
│   ├── profile.tsx            # الملف الشخصي
│   ├── auth.tsx               # المصادقة
│   ├── _layout.tsx            # الملاحة الرئيسية
│   ├── firebaseConfig.ts      # إعدادات Firebase
│   └── ...
├── assets/
│   ├── icon.png               # الأيقونة الرئيسية
│   ├── splash.png             # صورة الترحيب
│   ├── images/                # الصور
│   └── audio/                 # الملفات الصوتية
├── app.json                   # معلومات التطبيق
├── eas.json                   # إعدادات EAS
├── firebase.json              # إعدادات Firebase
├── package.json               # المكتبات
└── README.md                  # هذا الملف
```

---

## 🔧 المكتبات المستخدمة

### إطار العمل
- **React 19.1.0** - مكتبة JavaScript
- **React Native 0.81.5** - لبناء تطبيقات الهاتف
- **Expo 57.0.9** - أدوات تطوير التطبيقات

### الملاحة والتوجيه
- **Expo Router** - نظام التوجيه
- **React Navigation** - المتنقل
- **React Native Gesture Handler** - التفاعلات
- **React Native Reanimated** - الرسوميات والمؤثرات

### البيانات والخدمات
- **Firebase** - قاعدة البيانات والمصادقة
- **Axios** - طلبات HTTP
- **Async Storage** - التخزين المحلي

### الصوت والوسائط
- **Expo AV** - تشغيل الصوت والفيديو
- **Expo Video** - عرض الفيديوهات
- **React Native WebView** - عرض المحتوى الويب

### الموقع والخدمات
- **Expo Location** - تحديد الموقع الجغرافي
- **Adhan** - حساب مواقيت الصلاة
- **Expo Notifications** - الإخطارات

### الواجهة والتصميم
- **Expo Linear Gradient** - التدرجات
- **Lucide React Native** - الأيقونات
- **React Native SVG** - الصور المتجهة
- **Expo Image** - عرض الصور

---

## 🔐 الصلاحيات المطلوبة

### Android
```
✓ INTERNET
✓ ACCESS_NETWORK_STATE
✓ ACCESS_FINE_LOCATION
✓ ACCESS_COARSE_LOCATION
✓ WAKE_LOCK
✓ FOREGROUND_SERVICE
✓ FOREGROUND_SERVICE_MEDIA_PLAYBACK
✓ POST_NOTIFICATIONS
✓ RECEIVE_BOOT_COMPLETED
✓ SCHEDULE_EXACT_ALARM
✓ VIBRATE
✓ ACCESS_NOTIFICATION_POLICY
✓ RECORD_AUDIO
```

### iOS
```
✓ Location (For Qibla & Prayer Times)
✓ Microphone (For future voice features)
✓ Local Network (For faster service)
✓ Notifications (For prayer reminders)
```

---

## 📊 إحصائيات المشروع

- **عدد الشاشات**: 15+
- **عدد المكتبات**: 40+
- **عدد الملفات**: 100+
- **حجم التطبيق**: ~60MB (بعد الضغط)
- **الإصدار المتوافق**: Android 8.0+, iOS 14+

---

## 🐛 استكشاف الأخطاء

### المشكلة: لا يبدأ التطبيق
```bash
# تنظيف الذاكرة المؤقتة
npm start -- --clear

# إعادة تثبيت المكتبات
rm -r node_modules package-lock.json
npm install
```

### المشكلة: خطأ في البناء
```bash
# التحقق من الإصدار
node --version
npm --version

# تحديث npm
npm install -g npm@latest

# إعادة محاولة البناء
eas build --platform android --clear-cache
```

### المشكلة: الملفات الصوتية لا تشتغل
```bash
# التحقق من وجود الملفات
ls assets/audio/

# اختبار المسار في الكود
console.log(require('assets/audio/file.mp3'))
```

---

## 📝 ملفات التوثيق

- **BUILD_INFO.md** - معلومات مفصلة عن البناء
- **DEPLOYMENT_GUIDE.md** - دليل الرفع خطوة بخطوة
- **PACKAGE_INFO.txt** - معلومات الحزمة الكاملة
- **PACKAGE_NAMES.json** - معرفات الحزمة بصيغة JSON
- **UPLOAD_CHECKLIST.md** - قائمة مراجعة الرفع

---

## 🚀 الخطوات التالية

### قبل الرفع الأول:
1. ✅ بناء المشروع محليًا
2. ✅ اختبار جميع الميزات
3. ✅ التأكد من الملفات الصوتية
4. ✅ تصحيح أي أخطاء

### الرفع على المتاجر:
1. 📱 إنشاء حساب Google Play Developer
2. 🍎 إنشاء حساب Apple Developer
3. 📤 بناء النسخ الإنتاجية
4. 🔄 رفع التطبيق للمراجعة
5. ✅ انتظار الموافقة

### بعد النشر:
1. 📊 مراقبة التقييمات
2. 🔄 إطلاق تحديثات دورية
3. 📈 تحسين الأداء
4. 💬 الاستجابة لتعليقات المستخدمين

---

## 📞 الدعم والمساعدة

### الموارد الرسمية:
- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [Firebase Docs](https://firebase.google.com/docs)
- [Google Play Console Help](https://support.google.com/googleplay)
- [App Store Connect Help](https://help.apple.com/app-store-connect/)

### مجتمعات:
- Expo Community Forums
- React Native Community
- Firebase Support

---

## 📄 الترخيص

هذا المشروع محفوظ بموجب ترخيص خاص.

---

## 👨‍💻 الفريق

تطبيق يقين الإيمان - تطبيق إسلامي متكامل

---

**الحالة**: ✅ جاهز للبناء والرفع الفوري  
**التاريخ**: 30 يوليو 2026  
**الإصدار**: 1.0.0

---

## 🎉 شكراً لاستخدامك تطبيق يقين الإيمان

"ومن يتق الله يجعل له مخرجاً"
