# 🔗 دمج نظام الأذان مع prayer.tsx

## 📋 نقاط التكامل الرئيسية

نظام الأذان الجديد متوافق تماماً مع `prayer.tsx` ويمكن دمجه بسهولة. إليك كيفية القيام بذلك:

---

## 1️⃣ الاستيرادات المطلوبة

```typescript
// في أعلى ملف prayer.tsx
import { AdhanManager, AdhanConfig } from './AdhanManager';
import { 
  initializeAdhanSystem,
  getPrayerTimesFromLocation,
  scheduleDailyAdhan,
  playAdhanManually,
  stopCurrentAdhan,
  playIqamahNow,
  changeSheikhAndReschedule,
  stopAllAdhans,
} from './ADHAN_INTEGRATION_EXAMPLE';
```

---

## 2️⃣ الإعداد الأولي في useEffect

```typescript
// إضافة هذا useEffect بعد الإعداد الموجود
useEffect(() => {
  (async () => {
    // ... الكود الموجود ...
    
    // ✨ إضافة إعداد نظام الأذان
    try {
      await initializeAdhanSystem();
      
      // جدولة الأذان اليومي
      const success = await scheduleDailyAdhan();
      if (success) {
        console.log('✅ تم جدولة الأذان اليومي');
      }
    } catch (error) {
      console.error('❌ خطأ في إعداد نظام الأذان:', error);
    }
  })();
}, []);
```

---

## 3️⃣ تحديث الأزرار الموجودة

### الأذان اليدوي (استبدال الدالة الموجودة)

```typescript
// استبدل triggerAdhan الموجودة بهذا:
const triggerAdhan = async () => {
  try {
    const sheikhId = await AsyncStorage.getItem('selected_sheikh_id') || '1';
    
    // استخدام النظام الجديد بدلاً من الطريقة القديمة
    await AdhanManager.playAdhan('الفجر', sheikhId);
    
    setNotificationBanner({ 
      type: 'adhan', 
      message: 'جاري تشغيل الأذان...' 
    });
  } catch (e) { 
    console.log('❌ خطأ:', e); 
  }
};
```

### إيقاف الأذان (إضافة دالة جديدة)

```typescript
const handleStopAdhan = async () => {
  try {
    await AdhanManager.stopAdhan();
    setNotificationBanner({ 
      type: 'info', 
      message: '⏹️ تم إيقاف الأذان' 
    });
  } catch (error) {
    console.error('❌ خطأ في إيقاف الأذان:', error);
  }
};
```

### تشغيل الإقامة (إضافة دالة جديدة)

```typescript
const handlePlayIqamah = async () => {
  try {
    const sheikhId = await AsyncStorage.getItem('selected_sheikh_id') || '1';
    await AdhanManager.playIqamah('الفجر', sheikhId);
    setNotificationBanner({ 
      type: 'audio', 
      message: '🔔 جاري تشغيل الإقامة...' 
    });
  } catch (error) {
    console.error('❌ خطأ:', error);
  }
};
```

---

## 4️⃣ تحديث قائمة المشايخ

```typescript
// استبدل onPress في قائمة المشايخ:
const handleSelectSeikh = async (sheikhId: string) => {
  try {
    setSelectedSheikhId(sheikhId);
    
    // استخدام النظام الجديد
    await changeSheikhAndReschedule(sheikhId);
    
    setNotificationBanner({ 
      type: 'success', 
      message: `✅ تم تغيير المؤذن` 
    });
    
    setTimeout(() => setNotificationBanner(null), 3000);
  } catch (error) {
    console.error('❌ خطأ في تغيير المؤذن:', error);
  }
};
```

---

## 5️⃣ الحفظ التلقائي عند التبديل بين الشاشات

```typescript
// إضافة هذا useEffect للتنظيف عند مغادرة الشاشة
useEffect(() => {
  return () => {
    // عند الخروج من شاشة prayer.tsx
    // ملاحظة: لا تيقف الأذان إذا كان يشغل الآن
    // فقط نظّف الموارد المؤقتة
  };
}, []);
```

---

## 6️⃣ إضافة عناصر واجهة جديدة

### زر إيقاف الأذان الحالي

```typescript
{isPlaying && (
  <TouchableOpacity 
    style={[styles.stopBtnContainer, { marginBottom: 15 }]} 
    onPress={handleStopAdhan}
  >
    <Ionicons name="stop-circle" size={24} color="#FFF" />
    <Text style={styles.stopBtnText}>إيقاف الأذان الحالي</Text>
  </TouchableOpacity>
)}
```

### زر سريع للإقامة

```typescript
{isPlaying && !isIqamahPlaying && (
  <TouchableOpacity 
    style={[styles.iqamahBtn, { marginBottom: 15 }]} 
    onPress={handlePlayIqamah}
  >
    <MaterialCommunityIcons name="clock-check" size={22} color="#FFF" />
    <Text style={styles.btnText}>تشغيل الإقامة الآن</Text>
  </TouchableOpacity>
)}
```

---

## 7️⃣ تحديث الحالات والمتغيرات

```typescript
// إضافة هذه المتغيرات الجديدة:
const [isIqamahPlaying, setIsIqamahPlaying] = useState(false);

// تحديث مراقب حالة النظام:
useEffect(() => {
  const interval = setInterval(() => {
    const status = AdhanManager.getStatus();
    setIsIqamahPlaying(status.isIqamahPlaying);
  }, 1000);
  
  return () => clearInterval(interval);
}, []);
```

---

## 8️⃣ معالجة الإشعارات المدمجة

```typescript
// في الـ listener الموجود، أضف معالجة إضافية:
Notifications.addNotificationResponseReceivedListener(response => {
  const actionIdentifier = response.actionIdentifier;
  const data = response.notification.request.content.data;

  if (data?.type === 'adhan') {
    // تم الضغط على إشعار الأذان
    console.log('✅ تم الضغط على إشعار الأذان:', data.prayerName);
  } else if (data?.type === 'iqamah') {
    // تم الضغط على إشعار الإقامة
    console.log('✅ تم الضغط على إشعار الإقامة:', data.prayerName);
  }
});
```

---

## 📝 قائمة التعديلات

- [ ] استيراد `AdhanManager`
- [ ] استيراد الدوال من `ADHAN_INTEGRATION_EXAMPLE`
- [ ] إضافة `initializeAdhanSystem()` في useEffect
- [ ] تحديث `triggerAdhan()` لاستخدام النظام الجديد
- [ ] إضافة `handleStopAdhan()`
- [ ] إضافة `handlePlayIqamah()`
- [ ] تحديث `handleSelectSeikh()`
- [ ] إضافة `isIqamahPlaying` state
- [ ] إضافة أزرار جديدة للواجهة
- [ ] تحديث معالجات الإشعارات
- [ ] اختبار على iOS و Android
- [ ] التحقق من عمل جميع الميزات

---

## 🧪 الاختبار

### 1. اختبار الإعداد
```typescript
// في React DevTools أو console
AdhanManager.getStatus()
// يجب أن ترى: { isAdhanPlaying: false, isIqamahPlaying: false, ... }
```

### 2. اختبار التشغيل
```typescript
// جرب تشغيل الأذان يدويًا
await AdhanManager.playAdhan('الفجر', '1')
// يجب أن تسمع الصوت
```

### 3. اختبار الجدولة
```typescript
// تحقق من الإشعارات المجدولة
await Notifications.getAllScheduledNotificationsAsync()
// يجب أن ترى 10 إشعارات (5 أذان + 5 إقامات)
```

---

## 🔄 الانتقالية من النظام القديم

### النظام القديم:
```typescript
const triggerAdhan = async () => {
  const sheikh = LOCAL_LIBRARY[0];
  const { sound: newSound } = await Audio.Sound.createAsync(sheikh.adhan);
  await newSound.setVolumeAsync(volume);
};
```

### النظام الجديد:
```typescript
const triggerAdhan = async () => {
  const sheikhId = await AsyncStorage.getItem('selected_sheikh_id') || '1';
  await AdhanManager.playAdhan('الفجر', sheikhId);
};
```

---

## ✅ فوائد الدمج

✅ **كود أنظف:** تجريد منطق الأذان في `AdhanManager`  
✅ **إعادة استخدام:** استخدام النظام في شاشات أخرى  
✅ **صيانة أسهل:** تحديثات مركزية  
✅ **اختبارات أفضل:** اختبارات منفصلة ومتكاملة  
✅ **أداء أفضل:** معالجة أخطاء شاملة  

---

## 🎯 مثال كامل للاستخدام

```typescript
// مثال على شاشة prayer.tsx المحسّنة
export default function SmartAdhanApp() {
  // ... المتغيرات الموجودة ...
  const [isIqamahPlaying, setIsIqamahPlaying] = useState(false);

  useEffect(() => {
    (async () => {
      // الإعداد الأولي
      await initializeAdhanSystem();
      
      // جدولة الأذان
      await scheduleDailyAdhan();
    })();
  }, []);

  // مراقبة حالة النظام
  useEffect(() => {
    const interval = setInterval(() => {
      const status = AdhanManager.getStatus();
      setIsIqamahPlaying(status.isIqamahPlaying);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // معالجات الأحداث
  const handlePlayAdhan = () => playAdhanManually('الفجr');
  const handleStopAdhan = () => stopCurrentAdhan();
  const handlePlayIqamah = () => playIqamahNow('الفجr');

  // التنظيف عند الخروج
  useEffect(() => {
    return () => {
      // التنظيف إذا لزم الأمر
    };
  }, []);

  return (
    <View>
      {/* أزرار التحكم */}
      <Button onPress={handlePlayAdhan} title="▶️ الأذان" />
      <Button onPress={handleStopAdhan} title="⏹️ إيقاف" />
      <Button onPress={handlePlayIqamah} title="🔔 الإقامة" />
    </View>
  );
}
```

---

## 📚 موارد إضافية

- **الدليل الكامل:** ADHAN_SYSTEM_DOCS.md
- **الأمثلة:** ADHAN_INTEGRATION_EXAMPLE.tsx
- **الاختبارات:** AdhanManager.test.ts
- **الأنواع:** AdhanManager.types.ts
- **البدء السريع:** QUICK_START.md

---

## 🆘 استكشاف المشاكل المشتركة

### المشكلة: الأذان لا يشغل بعد التحديث
**الحل:**
```typescript
// تأكد من استدعاء setupAudioMode()
await AdhanManager.setupAudioMode();
await AdhanManager.playAdhan('الفجر', '1');
```

### المشكلة: الإشعارات لا تظهر
**الحل:**
```typescript
// تحقق من الصلاحيات
const hasPermission = await AdhanManager.requestNotificationPermissions();
// إعادة بدء التطبيق
```

### المشكلة: الأوقات غير صحيحة
**الحل:**
```typescript
// تأكد من تحديث أوقات الصلاة من الموقع الفعلي
const prayerData = await getPrayerTimesFromLocation();
```

---

## 🎉 النتيجة النهائية

بعد الدمج، ستحصل على:
✅ نظام أذان متقدم وموثوق  
✅ إشعارات ذكية ومخصصة  
✅ تجربة مستخدم محسّنة  
✅ كود أنظف وأسهل صيانة  
✅ أداء أفضل وأخطاء أقل  

---

**جاهز للدمج والاختبار! 🚀**
