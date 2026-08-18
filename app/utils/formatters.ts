/**
 * دوال التنسيق والمساعدة
 */

/**
 * تنسيق الوقت لعرض أفضل
 */
export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * تنسيق التاريخ
 */
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * تنسيق التاريخ والوقت معاً
 */
export const formatDateTime = (date: Date): string => {
  return `${formatDate(date)} - ${formatTime(date)}`;
};

/**
 * تحويل الثواني إلى دقائق وثواني
 */
export const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

/**
 * اختصار النص الطويل
 */
export const truncateText = (text: string, length: number = 50): string => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

/**
 * تحويل الأرقام إلى صيغة مقروءة
 */
export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

/**
 * تحويل الدرجات إلى اتجاهات (N, S, E, W)
 */
export const getCompassDirection = (degrees: number): string => {
  const directions = ['شمال ↑', 'شمال شرق ↗', 'شرق →', 'جنوب شرق ↘', 'جنوب ↓', 'جنوب غرب ↙', 'غرب ←', 'شمال غرب ↖'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
};

/**
 * حساب المسافة بين نقطتين (بصيغة Haversine)
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // نصف قطر الأرض بالكيلومترات
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * التحويل من درجات إلى راديان
 */
export const degreesToRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * التحويل من راديان إلى درجات
 */
export const radiansToDegrees = (radians: number): number => {
  return radians * (180 / Math.PI);
};

/**
 * حساب اتجاه القبلة (الأزمت)
 */
export const calculateQiblaDirection = (
  userLat: number,
  userLon: number,
  kaabaLat: number = 21.4225,
  kaabaLon: number = 39.8262
): number => {
  const dLon = degreesToRadians(kaabaLon - userLon);
  const userLatRad = degreesToRadians(userLat);
  const kaabaLatRad = degreesToRadians(kaabaLat);

  const y = Math.sin(dLon) * Math.cos(kaabaLatRad);
  const x =
    Math.cos(userLatRad) * Math.sin(kaabaLatRad) -
    Math.sin(userLatRad) * Math.cos(kaabaLatRad) * Math.cos(dLon);

  let bearing = Math.atan2(y, x);
  bearing = radiansToDegrees(bearing);
  bearing = (bearing + 360) % 360;

  return bearing;
};

/**
 * التحقق من صحة البريد الإلكتروني
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * التحقق من صحة رقم الهاتف السعودي
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^(\+966|966|0)?5[0-9]{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * تحويل الأحرف الإنجليزية إلى عربية
 */
export const englishToArabicNumbers = (str: string): string => {
  const arabicNumbers: { [key: string]: string } = {
    '0': '٠',
    '1': '١',
    '2': '٢',
    '3': '٣',
    '4': '٤',
    '5': '٥',
    '6': '٦',
    '7': '٧',
    '8': '٨',
    '9': '٩',
  };

  return str.replace(/[0-9]/g, (digit) => arabicNumbers[digit] || digit);
};

/**
 * تحويل الأرقام العربية إلى إنجليزية
 */
export const arabicToEnglishNumbers = (str: string): string => {
  const arabicNumbers: { [key: string]: string } = {
    '٠': '0',
    '١': '1',
    '٢': '2',
    '٣': '3',
    '٤': '4',
    '٥': '5',
    '٦': '6',
    '٧': '7',
    '٨': '8',
    '٩': '9',
  };

  return str.replace(/[٠-٩]/g, (digit) => arabicNumbers[digit] || digit);
};
