# 🕌 نظام الأذان والإقامة المتقدم - دليل المستخدم

## 📋 نظرة عامة

نظام متكامل لإدارة الأذان والإقامة بطريقة ذكية وقابلة للتخصيص، يوفر:

- ✅ جدولة أذان تلقائية لجميع أوقات الصلاة الخمس
- ✅ تشغيل الإقامة تلقائياً بعد الأذان بـ 15 دقيقة (قابلة للتخصيص)
- ✅ إشعارات ذكية مع أزرار للتحكم السريع
- ✅ دعم أصوات متعددة من مشايخ مختلفين
- ✅ حفظ الإعدادات في AsyncStorage
- ✅ معالجة أخطاء شاملة

---

## 🚀 البدء السريع

### 1. الاستيراد الأساسي

```typescript
import { AdhanManager, AdhanConfig } from './app/AdhanManager';
```

### 2. إعداد النظام

```typescript
// طلب صلاحيات الإشعارات
await AdhanManager.requestNotificationPermissions();

// إعداد نمط الصوت (تشغيل حتى في الوضع الصامت)
await AdhanManager.setupAudioMode();
```

### 3. جدولة الأذان

```typescript
const adhanConfig: AdhanConfig = {
  sheikhId: '1', // معرف الشيخ
  adhanTimes: {
    Fajr: new Date(2024, 0, 1, 5, 30),     // الفجر الساعة 5:30
    Dhuhr: new Date(2024, 0, 1, 12, 0),    // الظهر الساعة 12:00
    Asr: new Date(2024, 0, 1, 15, 30),     // العصر الساعة 15:30
    Maghrib: new Date(2024, 0, 1, 17, 45), // المغرب الساعة 17:45
    Isha: new Date(2024, 0, 1, 19, 15),    // العشاء الساعة 19:15
  },
  iqamahDelayMinutes: 15, // الإقامة بعد 15 دقيقة
  isEnabled: true,
  cityName: 'الرياض',
};

// جدولة الأذان
const success = await AdhanManager.scheduleAdhan(adhanConfig);
if (success) {
  console.log('✅ تم جدولة الأذان بنجاح');
}
```

---

## 📖 الوظائف الأساسية

### 1. تشغيل الأذان فوراً

```typescript
// تشغيل أذان الفجر بصوت عبد الباسط
await AdhanManager.playAdhan('الفجر', '1');

// تشغيل أذان الظهر بصوت ياسر الدوسري
await AdhanManager.playAdhan('الظهر', '2');
```

### 2. إيقاف الأذان

```typescript
// إيقاف الأذان الحالي
await AdhanManager.stopAdhan();
```

### 3. تشغيل الإقامة فوراً

```typescript
// تشغيل إقامة الفجر
await AdhanManager.playIqamah('الفجر', '1');
```

### 4. إيقاف الإقامة

```typescript
// إيقاف الإقامة الحالية
await AdhanManager.stopIqamah();
```

### 5. جدولة الإقامة التلقائية

```typescript
// جدولة الإقامة بعد 15 دقيقة من تشغيل الأذان
await AdhanManager.scheduleIqamah('الفجر', 15, '1');
```

### 6. إيقاف جميع الأصوات

```typescript
// إيقاف الأذان والإقامة والمؤقتات
await AdhanManager.stopAll();
```

### 7. تحديث الإعدادات

```typescript
await AdhanManager.updateConfig({
  iqamahDelayMinutes: 20, // تغيير تأخير الإقامة لـ 20 دقيقة
  isEnabled: false,       // تعطيل الأذان
});
```

### 8. الحصول على الحالة الحالية

```typescript
const status = AdhanManager.getStatus();
console.log(status.isAdhanPlaying);   // هل الأذان يشغل الآن؟
console.log(status.isIqamahPlaying);  // هل الإقامة تشغل الآن؟
console.log(status.currentConfig);    // الإعدادات الحالية
```

---

## 🔊 إدارة الأصوات والمشايخ

### معرفات المشايخ المتاحة:

| المعرف | الشيخ | الأذان | الإقامة |
|--------|-------|--------|----------|
| 1 | عبد الباسط عبد الصمد | ✅ | ✅ |
| 2 | ياسر الدوسري | ✅ | ✅ |
| 3 | ناصر القطامي | ✅ | ✅ |
| 4 | مشاري العفاسي | ✅ | ✅ |
| 5 | علي ملا | ✅ | ✅ |
| 6 | محمد قصاص | ✅ | ✅ |
| 7 | محمد رفعت | ✅ | - |
| 8 | المنشاوي | ✅ | - |
| 9 | سيد النقشبندي | ✅ | - |
| 10 | نصر الدين طوبار | ✅ | - |

### حفظ الشيخ المختار

عند تشغيل الأذان، يتم حفظ الشيخ المختار تلقائياً في AsyncStorage:

```typescript
const savedSheikhId = await AsyncStorage.getItem('selected_sheikh_id');
console.log('الشيخ المحفوظ:', savedSheikhId);
```

---

## 🔔 نظام الإشعارات

### الإشعارات التلقائية

عند جدولة الأذان، يتم إنشاء إشعارات تلقائية:

1. **إشعار الأذان:**
   - العنوان: `🕌 حان وقت أذان الفجر`
   - الجسم: `الرياض • ادخل المسجد أو صلّ في بيتك`
   - الأولوية: أقصى
   - الاهتزاز: نمط مكثف

2. **إشعار الإقامة:**
   - العنوان: `⏰ قد أقيمت صلاة الفجر`
   - الجسم: `الرياض • لا تؤخر عن الجماعة`
   - الأولوية: عالية
   - الاهتزاز: نمط معتدل

### معالجة الإشعارات

```typescript
import * as Notifications from 'expo-notifications';

// معالجة الإشعارات الواردة
Notifications.addNotificationReceivedListener(notification => {
  const data = notification.request.content.data;
  
  if (data?.type === 'adhan') {
    console.log('أذان:', data.prayerName);
  } else if (data?.type === 'iqamah') {
    console.log('إقامة:', data.prayerName);
  }
});

// معالجة الاستجابات للإشعارات
Notifications.addNotificationResponseReceivedListener(response => {
  const data = response.notification.request.content.data;
  // معالجة الضغط على الإشعار
});
```

---

## 💾 حفظ وتحميل الإعدادات

### حفظ الإعدادات تلقائياً

عند جدولة الأذان، يتم حفظ الإعدادات تلقائياً:

```typescript
// البيانات المحفوظة:
{
  "sheikhId": "1",
  "iqamahDelayMinutes": 15,
  "isEnabled": true,
  "cityName": "الرياض"
}
```

### تحميل الإعدادات المحفوظة

```typescript
const savedConfig = await AdhanManager.loadSavedConfig();
if (savedConfig) {
  console.log('الشيخ المحفوظ:', savedConfig.sheikhId);
  console.log('تأخير الإقامة:', savedConfig.iqamahDelayMinutes);
}
```

---

## 🎯 حالات الاستخدام الشائعة

### حالة 1: تشغيل الأذان التلقائي يومياً

```typescript
useEffect(() => {
  const setupDaily = async () => {
    // الحصول على أوقات الصلاة
    const prayerTimes = await getPrayerTimesForToday();
    
    // جدولة الأذان
    await AdhanManager.scheduleAdhan({
      sheikhId: '1',
      adhanTimes: prayerTimes,
      iqamahDelayMinutes: 15,
      isEnabled: true,
      cityName: 'الرياض',
    });
  };
  
  setupDaily();
}, []);
```

### حالة 2: تغيير الشيخ وإعادة الجدولة

```typescript
const changeSeikh = async (newSheikhId: string) => {
  // تحديث الإعدادات
  await AdhanManager.updateConfig({
    sheikhId: newSheikhId,
  });
  
  // إعادة جدولة الأذان
  const config = AdhanManager.getStatus().currentConfig;
  if (config) {
    await AdhanManager.scheduleAdhan({
      ...config,
      sheikhId: newSheikhId,
    });
  }
};
```

### حالة 3: السماح للمستخدم بتشغيل الأذان يدويًا

```typescript
const handlePlayAdhanManually = async (prayerName: string) => {
  const sheikhId = await AsyncStorage.getItem('selected_sheikh_id') || '1';
  await AdhanManager.playAdhan(prayerName, sheikhId);
};
```

### حالة 4: تشغيل الإقامة من زر الإشعار

```typescript
const handleIqamahButton = async () => {
  const status = AdhanManager.getStatus();
  if (status.currentConfig) {
    // افترض أننا نعرف أي صلاة تشغل الآن
    await AdhanManager.playIqamah('الفجر', status.currentConfig.sheikhId);
  }
};
```

---

## ⚠️ معالجة الأخطاء

```typescript
try {
  // محاولة جدولة الأذان
  const success = await AdhanManager.scheduleAdhan(config);
  
  if (!success) {
    console.error('فشل في جدولة الأذان');
  }
} catch (error) {
  console.error('خطأ:', error);
}

// الأخطاء المحتملة:
// - عدم الصلاحيات: "لم تُمنح صلاحيات الإشعارات"
// - خطأ في الصوت: "خطأ في تشغيل الأذان"
// - خطأ في AsyncStorage: "خطأ في حفظ الإعدادات"
```

---

## 🔐 نصائح الأمان

1. **تحقق من الصلاحيات دائماً:**
   ```typescript
   await AdhanManager.requestNotificationPermissions();
   ```

2. **استخدم URLs موثوقة للأصوات:**
   - استخدم روابط HTTPS
   - تأكد من توفر الملفات

3. **معالجة الأخطاء:**
   - استخدم try-catch دائماً
   - سجل الأخطاء للتصحيح

4. **تنظيف الموارد:**
   ```typescript
   // عند إغلاق التطبيق
   await AdhanManager.stopAll();
   ```

---

## 📱 التوافقية

- **iOS:** ✅ (يشغل الصوت في وضع الصمت)
- **Android:** ✅ (مع دعم القنوات والاهتزاز)
- **Web:** ⚠️ (محدود - بدون إشعارات فوراً)

---

## 🐛 استكشاف الأخطاء

### المشكلة: الأذان لا يشغل

**الحل:**
```typescript
// 1. تحقق من الصلاحيات
const hasPermission = await AdhanManager.requestNotificationPermissions();

// 2. تأكد من إعداد نمط الصوت
await AdhanManager.setupAudioMode();

// 3. جرّب التشغيل المباشر
await AdhanManager.playAdhan('الفجر', '1');
```

### المشكلة: الإشعارات لا تظهر

**الحل:**
```typescript
// 1. تحقق من تفعيل الإشعارات على الجهاز
// 2. تأكد من أن التطبيق لديه صلاحيات الإشعارات
// 3. جرّب إعادة بدء التطبيق
```

### المشكلة: الأذان يتوقف بعد قليل

**الحل:**
```typescript
// تأكد من أن النشاط في الخلفية مفعّل
await AdhanManager.setupAudioMode();
```

---

## 📞 الدعم والمساعدة

للمساعدة والإبلاغ عن الأخطاء، يرجى:
1. تسجيل الخطأ في الـ logs
2. وصف الخطوات لإعادة الخطأ
3. ذكر نوع الجهاز (iOS/Android)

---

**تم التحديث آخر مرة:** 2024
