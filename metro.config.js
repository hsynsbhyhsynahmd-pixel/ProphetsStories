const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 🚫 قوله يطنش المجلدات اللي فيها ملفات تقيلة تماماً
config.resolver.blockList = [
  /assets\/audio\/khutbahs\/.*/, 
  /assets\/audio\/.*/ 
];

module.exports = config;