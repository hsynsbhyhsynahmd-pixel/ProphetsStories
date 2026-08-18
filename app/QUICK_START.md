# 🚀 البدء السريع - نظام الأذان والإقامة

## 5 خطوات فقط للبدء

### 1️⃣ الاستيراد
```typescript
import { AdhanManager } from './app/AdhanManager';
```

### 2️⃣ الإعداد الأولي
```typescript
// في useEffect عند فتح التطبيق
useEffect(() => {
  initAdhan();
}, []);

async function initAdhan() {
  // طلب الصلاحيات
  await AdhanManager.requestNotificationPermissions();
  
  // إعداد الصوت
  await AdhanManager.setupAudioMode();
}
```

### 3️⃣ جدولة الأذان اليومي
```typescript
import { AdhanConfig } from './app/AdhanManager';

async function scheduleToday() {
  const config: AdhanConfig = {
    sheikhId: '1',
    adhanTimes: {
      Fajr: new Date(2024, 0, 1, 5, 30),
      Dhuhr: new Date(2024, 0, 1, 12, 0),
      Asr: new Date(2024, 0, 1, 15, 30),
      Maghrib: new Date(2024, 0, 1, 17, 45),
      Isha: new Date(2024, 0, 1, 19, 15),
    },
    iqamahDelayMinutes: 15,
    isEnabled: true,
    cityName: 'الرياض',
  };
  
  await AdhanManager.scheduleAdhan(config);
}
```

### 4️⃣ إضافة الأزرار في الواجهة
```typescript
import { Button } from 'react-native';

export function AdhanControls() {
  return (
    <View>
      <Button 
        title="▶️ تشغيل الأذان"
        onPress={() => AdhanManager.playAdhan('الفجر', '1')}
      />
      <Button 
        title="⏹️ إيقاف"
        onPress={() => AdhanManager.stopAdhan()}
      />
      <Button 
        title="🔔 الإقامة"
        onPress={() => AdhanManager.playIqamah('الفجر', '1')}
      />
    </View>
  );
}
```

### 5️⃣ تنظيف عند الخروج
```typescript
useEffect(() => {
  return () => {
    // إيقاف جميع الأصوات عند مغادرة الشاشة
    AdhanManager.stopAll();
  };
}, []);
```

---

## 📊 معرفات المشايخ السريعة

```
1 = عبد الباسط        6 = محمد قصاص
2 = ياسر الدوسري     7 = محمد رفعت
3 = ناصر القطامي     8 = المنشاوي
4 = مشاري العفاسي    9 = سيد النقشبندي
5 = علي ملا           10 = نصر الدين طوبار
```

---

## 🎯 الاستخدام المباشر

### تشغيل الأذان فوراً
```typescript
await AdhanManager.playAdhan('الفجر', '1');
```

### إيقاف الأذان
```typescript
await AdhanManager.stopAdhan();
```

### تشغيل الإقامة
```typescript
await AdhanManager.playIqamah('الفجر', '1');
```

### إيقاف الإقامة
```typescript
await AdhanManager.stopIqamah();
```

### تحديث الإعدادات
```typescript
await AdhanManager.updateConfig({
  iqamahDelayMinutes: 20,
  isEnabled: false,
});
```

### الحصول على الحالة
```typescript
const status = AdhanManager.getStatus();
console.log(status.isAdhanPlaying); // true/false
```

---

## 💡 نصائح مهمة

1. **اجعل `setupAudioMode()` أول شيء** - قبل أي تشغيل صوت
2. **طلب الصلاحيات مبكراً** - عند بدء التطبيق
3. **استخدم `stopAll()` عند الخروج** - لتنظيف الموارد
4. **احفظ الشيخ المختار** - في AsyncStorage
5. **معالجة الأخطاء** - استخدم try-catch دائماً

---

## 🔗 روابط مفيدة

- **الدليل الكامل:** ADHAN_SYSTEM_DOCS.md
- **أمثلة عملية:** ADHAN_INTEGRATION_EXAMPLE.tsx
- **الاختبارات:** AdhanManager.test.ts
- **الأنواع:** AdhanManager.types.ts

---

## ❓ أسئلة شائعة

**س: كيف أتأكد من أن الأذان يشغل في وضع الصمت؟**
ج: استدعِ `setupAudioMode()` قبل التشغيل

**س: كيف أحفظ الشيخ المختار؟**
ج: يتم الحفظ تلقائياً في AsyncStorage عند التشغيل

**س: هل يمكن تغيير الشيخ؟**
ج: نعم! باستخدام `updateConfig()` أو `changeSheikhAndReschedule()`

---

## ✅ تم! 
أنت الآن جاهز لاستخدام نظام الأذان 🎉
