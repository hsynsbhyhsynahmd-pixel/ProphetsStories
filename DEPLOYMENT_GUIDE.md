# دليل الرفع والنشر - تطبيق يقين الإيمان

## المعلومات الأساسية للحزمة

### معرّف الحزمة الفريد
- **Android Package Name**: `com.yaqeen.iman`
- **iOS Bundle Identifier**: `com.yaqeen.iman`
- **أسم الـ Expo Slug**: `yaqeen-iman`

### الإصدار الحالي
- **Version**: 1.0.0
- **Android Version Code**: 1
- **iOS Build Number**: 1

### معرف المشروع
- **EAS Project ID**: `deec75ae-b647-46ce-853d-0ba3b3b720c9`
- **Firebase Project**: hussein-academy

---

## خطوات البناء على أنظمة مختلفة

### 1. إعداد البيئة

```bash
# تثبيت CLI الأدوات
npm install -g eas-cli expo-cli

# تسجيل الدخول إلى Expo
eas login

# التحقق من حالة المشروع
eas project info
```

### 2. بناء لـ Android

#### بناء APK (للتطوير والاختبار)
```bash
eas build --platform android --profile preview
```

#### بناء App Bundle (لـ Google Play Store)
```bash
eas build --platform android --profile production
```

#### بناء مع الرفع التلقائي
```bash
eas build --platform android --auto-submit
```

### 3. بناء لـ iOS

#### بناء لـ TestFlight
```bash
eas build --platform ios
```

#### بناء للـ App Store
```bash
eas build --platform ios --auto-submit
```

### 4. بناء الويب (Firebase Hosting)

```bash
# إنشاء النسخة الإنتاجية من الويب
npx expo export --platform web

# الرفع إلى Firebase
firebase deploy --only hosting
```

---

## ملفات الإعدادات المهمة

### app.json
يحتوي على معلومات التطبيق الأساسية:
- اسم التطبيق الرسمي
- الأيقونة والصورة الترحيبية
- الصلاحيات المطلوبة
- معرفات الحزم
- إعدادات الإخطارات

### eas.json
يحتوي على ملفات البناء والإرسال:
- استراتيجيات البناء (development, preview, production)
- إعدادات Google Play Store
- تفاصيل التوزيع

### firebase.json
إعدادات Firebase Hosting:
- المجلد المنشور (dist)
- إعادة الكتابة (rewrites) للتطبيقات أحادية الصفحة

### netlify.toml
إعدادات Netlify (إذا تم الرفع إليها بدلاً من Firebase):
- أمر البناء
- المجلد الذي سيتم نشره
- قواعس التوجيه

---

## عملية الرفع الكاملة للـ Google Play

### الخطوة 1: إعداد حساب Google Play Developer
1. انتقل إلى https://play.google.com/console
2. أنشئ حسابًا للمطور (رسم تسجيل لمرة واحدة)
3. انتظر موافقة الحساب

### الخطوة 2: إنشاء تطبيق جديد
1. في Google Play Console، انقر على "إنشاء تطبيق"
2. اسم التطبيق: "يقين الإيمان"
3. اختر "تطبيق"
4. اختر اللغات والفئات

### الخطوة 3: إعداد متجر Play
1. أضف وصفًا للتطبيق
2. أضف لقطات شاشة (مقاس 1080×1920 بكسل)
3. أضف أيقونة التطبيق (512×512 بكسل)
4. أضف صورة العنوان (1024×500 بكسل)
5. اختر الفئة والتصنيف

### الخطوة 4: رفع APK/App Bundle
```bash
# بناء الـ App Bundle
eas build --platform android --profile production

# بعد انتهاء البناء، سيكون لديك رابط لتحميل الـ bundle
# أرفعه يدويًا عبر Google Play Console
```

---

## عملية الرفع لـ App Store

### الخطوة 1: إعداد حساب Apple Developer
1. انتقل إلى https://developer.apple.com
2. التحقق من الهاتف والعنوان
3. اختر برنامج المطورين المناسب

### الخطوة 2: إنشاء معرف تطبيق
1. في Apple Developer portal، انتقل إلى "Identifiers"
2. أضف معرف جديد: `com.yaqeen.iman`
3. فعّل الميزات المطلوبة

### الخطوة 3: رفع النسخة
```bash
# بناء وإرسال إلى TestFlight
eas build --platform ios --auto-submit
```

---

## تتبع حالة البناء

```bash
# عرض جميع عمليات البناء
eas builds

# عرض تفاصيل بناء معين
eas builds --status in-progress

# معاينة السجلات
eas build:log <build-id>
```

---

## تحديث الإصدار

لكل تحديث جديد:

1. **تحديث الإصدار في app.json**:
   ```json
   "version": "1.0.1"  // تغيير الإصدار
   ```

2. **تحديث رقم الإصدار**:
   - Android: `versionCode` (يجب أن يكون أكبر من السابق)
   - iOS: `buildNumber` (يجب أن يكون أكبر من السابق)

3. **بناء النسخة الجديدة**:
   ```bash
   eas build --platform android
   eas build --platform ios
   ```

---

## موارد إضافية

- [Expo EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer/)
- [Apple App Store Connect Help](https://help.apple.com/app-store-connect/)
- [Firebase Hosting Guide](https://firebase.google.com/docs/hosting)

---

## ملاحظات مهمة

✅ **محفوظ**: جميع الملفات الصوتية والصور  
✅ **معدل**: الإصدار الأولي يبدأ من 1.0.0  
✅ **آمن**: معرفات الحزم موثقة وآمنة  
✅ **كامل**: جميع الصلاحيات المطلوبة مضافة  
✅ **جاهز**: التطبيق جاهز للبناء والرفع الفوري

---

**آخر تحديث**: 30 يوليو 2026
