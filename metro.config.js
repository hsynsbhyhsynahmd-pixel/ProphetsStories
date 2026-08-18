const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// تحسينات Metro للبناء المستقر
config.resolver.blockList = [
  /node_modules\/whatwg-fetch\/dist\/.*\.umd\.js/,
  /node_modules\/axios\/dist\/esm\/.*\.js/,
  /assets\/audio\/khutbahs\/.*/,
  /\.expo\/.*/,
  /dist\/.*/,
  /\.git\/.*/,
];

// تحسينات الأداء
config.resolver.useWatchman = true;
config.maxWorkers = 4;

// تجاهل المشاكل غير الضرورية
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: false,
    },
  }),
};

module.exports = config;