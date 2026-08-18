# معلومات البناء والرفع - تطبيق يقين الإيمان

## معلومات الحزمة الأساسية
- **اسم التطبيق**: يقين الإيمان (Yaqeen Al-Iman)
- **نوع المشروع**: Expo + React Native
- **الإصدار الحالي**: 1.0.0

## أسماء الحزم (Package Names)
### Android
- **Package Name**: `com.yaqeen.iman`
- **Version Code**: 1
- **Build Type**: app-bundle (للرفع على Google Play)

### iOS
- **Bundle Identifier**: `com.yaqeen.iman`
- **Build Number**: 1

## معرف مشروع EAS
- **Project ID**: `deec75ae-b647-46ce-853d-0ba3b3b720c9`
- **Slug**: `yaqeen-iman`

## Slug التطبيق
- **Expo Slug**: `yaqeen-iman`
- **App Scheme**: `yaqeen`

## المكتبات المثبتة الرئيسية
- expo@57.0.9
- react-native@0.81.5
- expo-router (للملاحة)
- firebase (للتخزين والمصادقة)
- expo-av (لتشغيل الصوت والفيديو)
- expo-notifications (للتنبيهات)
- expo-location (لمواقيت الصلاة)
- adhan (لحساب مواقيت الصلاة)
- axios (للطلبات)

## الصلاحيات المطلوبة (Android)
- `android.permission.WAKE_LOCK`
- `android.permission.FOREGROUND_SERVICE`
- `android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK`
- `android.permission.POST_NOTIFICATIONS`
- `android.permission.RECEIVE_BOOT_COMPLETED`
- `android.permission.VIBRATE`
- `android.permission.ACCESS_NOTIFICATION_POLICY`
- `android.permission.SCHEDULE_EXACT_ALARM`
- `android.permission.ACCESS_FINE_LOCATION`
- `android.permission.ACCESS_COARSE_LOCATION`
- `android.permission.INTERNET`
- `android.permission.ACCESS_NETWORK_STATE`
- `android.permission.RECORD_AUDIO`

## الميزات الرئيسية
- ✅ تلاوة القرآن الكريم بأصوات عالية الجودة
- ✅ مواقيت الصلاة الدقيقة المحسوبة من الموقع
- ✅ مكتبة الأذكار والأدعية
- ✅ الأحاديث والسنة النبوية
- ✅ الخطب الإسلامية
- ✅ الرقية الشرعية
- ✅ التسبيح والذكر
- ✅ قصص الأنبياء
- ✅ النصائح الإسلامية
- ✅ الألعاب التعليمية الإسلامية
- ✅ القبلة (اتجاه الكعبة)
- ✅ المرجع الإسلامي المتكامل

## أوامر البناء والرفع
```bash
# بناء للأندرويد (production)
eas build --platform android

# بناء للـ iOS (production)
eas build --platform ios

# بناء مع الرفع التلقائي
eas build --platform android --auto-submit

# معاينة محلية
npm start

# تشغيل على أندرويد محليًا
npm run android

# تشغيل على iOS محليًا
npm run ios
```

## ملاحظات مهمة
- التطبيق يحتفظ بجميع الملفات الصوتية والصور الموجودة
- لا يتم حذف أي أصوات أو صور من المشروع
- البناء يتم من خلال EAS (Expo Application Services)
- يتطلب حساب على Expo و EAS للرفع الكامل
