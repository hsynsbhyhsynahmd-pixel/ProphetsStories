// app.plugin.js
// Expo Config Plugin لتطبيق يقين الإيمان
// يتعامل مع الإعدادات المخصصة التي تم نقلها من app.json

const { withDangerousModifications, withAppDelegate } = require('expo/config-plugins');

module.exports = function appPlugin(config) {
  // لا توجد تعديلات خاصة مطلوبة حالياً
  // جميع الإعدادات الأساسية موجودة في app.json
  // الإعدادات المتقدمة (SDK versions, cleartext) موجودة في gradle.properties
  
  return config;
};
